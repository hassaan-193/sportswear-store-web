"use client";

import { useEffect, useRef, useState } from "react";
import * as T from "three";

/* A twisting chrome ring (swept elliptical tube, two full twists) with four chrome balls, drawn with three.js.
   - capped at ~30 fps, paused while off-screen or when the tab is hidden
   - one still frame when the user prefers reduced motion
   - falls back to a static image (class "no-webgl") when WebGL is unavailable */

const VERT = `varying vec3 vN; varying vec3 vP;
void main(){
  vec4 p=modelViewMatrix*vec4(position,1.);
  vP=p.xyz; vN=normalize(normalMatrix*normal);
  gl_Position=projectionMatrix*p;
}`;

const FRAG = `varying vec3 vN; varying vec3 vP; uniform float clock;
float strip(float x,float c,float w,float s){
  float fp=min(.35,fwidth(x));
  return (1.-smoothstep(w-.4*fp,w+s+.6*fp,abs(x-c)))*((w+s)/(w+s+.35*fp));
}
void main(){
  vec3 normal=normalize(vN);
  vec3 r=reflect(normalize(vP),normal);
  float v=r.y*.61+r.x*.48+sin(r.z*5.+clock)*.115;
  float fall=.5+.5*sin(v*5.3-1.4);
  vec3 metal=mix(vec3(.25,.28,.34),vec3(.84,.86,.91),fall);
  metal=mix(metal,vec3(.06,.072,.1),strip(v,-.09,.07,.08)*.99);
  metal=mix(metal,vec3(.98,.995,1.),strip(v,.082,.023,.073));
  metal=mix(metal,vec3(.96,.98,1.),strip(v,-.39,.03,.12));
  metal=mix(metal,vec3(.045,.06,.085),strip(v,.46,.04,.22));
  metal+=vec3(1.)*strip(v,.56,.012,.055)*.65;
  float a=sin(2.3*r.x-1.5*r.z+clock*.5);
  metal+=.39*strip(a,-.12,.03,.14);
  metal*=1.-.55*strip(a,.67,.05,.11);
  metal=mix(metal,vec3(.82,.14,.19),strip(v,.315,.003,.04)*smoothstep(-.2,.9,-r.z)*.72);
  float f=pow(max(0.,1.-abs(normal.z)),3.);
  metal=mix(metal,vec3(.84,.86,.91),max(f*.76,smoothstep(.24,1.,fwidth(v))*.76));
  gl_FragColor=vec4(metal,1.);
}`;

export function HeroGL() {
  const ref = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const target = ref.current;
    const stage = target?.parentElement;
    if (!target || !stage) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2", { antialias: true, alpha: true, powerPreference: "low-power" });
    if (!context) {
      setFallback(true);
      return;
    }
    const gl = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
    gl.setClearColor(0x000000, 0);
    const scene = new T.Scene();
    const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 50);
    camera.position.z = 7;
    const group = new T.Group();
    scene.add(group);

    // Swept, varying elliptical cross-section with two full twists; seams wrap so the reflections stay continuous.
    const n = 280, m = 52, tau = Math.PI * 2;
    const pos: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i < n; i++) {
      const a = (i * tau) / n, c = Math.cos(a), s = Math.sin(a);
      const curve = 0.048 * Math.cos(a * 3 + 0.4) + 0.02 * Math.sin(a * 5);
      const twist = a * 2 + 0.6 * Math.sin(3 * a);
      for (let j = 0; j < m; j++) {
        const b = (tau * j) / m;
        const u = (0.128 + 0.042 * Math.sin(a * 3 + 1)) * Math.cos(b);
        const v = 0.042 * Math.sin(b) * (0.87 + 0.13 * Math.cos(a * 5));
        const radius = curve + u * Math.cos(twist) - v * Math.sin(twist);
        const z = u * Math.sin(twist) + v * Math.cos(twist);
        pos.push(c * (0.804 + radius), s * (0.595 + radius), 0.2 * Math.sin(2 * a + 0.4) + z);
        const A = i * m + j, B = ((i + 1) % n) * m + j, C = ((i + 1) % n) * m + ((j + 1) % m), D = i * m + ((j + 1) % m);
        idx.push(A, B, D, B, C, D);
      }
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geometry.setIndex(idx);
    geometry.computeVertexNormals();
    const mat = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { clock: { value: 0 } }, vertexShader: VERT, fragmentShader: FRAG });
    group.add(new T.Mesh(geometry, mat));
    const ball = new T.SphereGeometry(1, 40, 28);
    for (const [x, y, z, r] of [[-0.87, 0.31, 0.1, 0.052], [0.9, -0.39, 0.38, 0.07], [-0.74, 0.44, 0.32, 0.018], [0.78, -0.54, 0.16, 0.029]]) {
      const orb = new T.Mesh(ball, mat);
      orb.scale.setScalar(r);
      orb.position.set(x, y, z);
      group.add(orb);
    }
    target.append(canvas);
    canvas.style.cssText = "display:block;width:100%;height:100%";

    let x = 0, y = 0, mx = 0, my = 0, theta = 0, visible = true, last = 0, frame = 0;
    const resize = () => {
      const w = Math.max(2, target.clientWidth), h = Math.max(2, target.clientHeight);
      gl.setPixelRatio(Math.min(2, Math.max(1.45, devicePixelRatio), 1550 / w));
      gl.setSize(w, h, false);
      camera.left = -w / h;
      camera.right = w / h;
      camera.updateProjectionMatrix();
      group.scale.setScalar(Math.min(w / h, 1.09));
      draw(performance.now(), true);
    };
    function draw(now: number, force = false) {
      if (!force && (!visible || document.hidden || now - last < 33)) return;
      last = now;
      mx += (x - mx) * 0.08;
      my += (y - my) * 0.08;
      const time = reduced.matches ? 0 : now * 0.00035;
      group.rotation.set(-0.27 + 0.11 * Math.sin(time) + my * 0.5, -0.1 + mx * 0.67 + 0.1 * Math.cos(time), 0.43 + theta + 0.1 * Math.sin(time));
      mat.uniforms.clock.value = time * 0.63;
      gl.render(scene, camera);
    }
    const loop = (t: number) => {
      frame = 0;
      draw(t);
      if (visible && !document.hidden && !reduced.matches) frame = requestAnimationFrame(loop);
    };
    const wake = () => {
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => {
      if (reduced.matches) return;
      const b = stage.getBoundingClientRect();
      x = (e.clientX - b.left) / b.width - 0.5;
      y = (e.clientY - b.top) / b.height - 0.5;
    };
    const onLeave = () => (x = y = 0);
    const ro = new ResizeObserver(resize);
    ro.observe(target);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      wake();
    });
    io.observe(stage);
    document.addEventListener("visibilitychange", wake);
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);
    resize();
    wake();

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", wake);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
      gl.dispose();
      geometry.dispose();
      mat.dispose();
      ball.dispose();
      canvas.remove();
    };
  }, []);

  return <div ref={ref} className={`hero-gl ${fallback ? "no-webgl" : ""}`} aria-hidden="true" />;
}
