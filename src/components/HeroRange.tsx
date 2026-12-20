"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { hrefFor, t } from "@/lib/i18n";
import type { Cat } from "@/lib/types";
import { Cta } from "./Cta";
import { Piece } from "./Piece";
import SplitText from "./reactbits/SplitText/SplitText";
import { Arrow, ArrowLeft, Expand } from "./Icons";
import { Modal, useUI } from "./ui";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Home hero: the editorial headline over the macro photo, with the range switcher on top of it.
 * Five ranges (thumbnails, prev/next, swipe), a product that floats and leans toward the pointer, and zoom.
 */
export function AetherHero({ ranges }: { ranges: Cat[] }) {
  const { locale } = useUI();
  // The hoodie (Casual wear) is the first thing visitors see on every load; the thumbnails keep their order.
  const [i, setI] = useState(() => Math.max(0, ranges.findIndex((r) => r.slug === "casual-wear")));
  const [zoom, setZoom] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const kit = useRef<HTMLDivElement>(null);
  const down = useRef<number | null>(null);
  const hold = useRef(false);
  const last = useRef(0);
  const n = ranges.length;
  const cur = ranges[i];
  const go = (d: number) => {
    last.current = Date.now();
    setI((v) => (v + d + n) % n);
  };

  // Kept as one element so switching slides never replays the headline animation.
  const heading = useMemo(
    () => <SplitText tag="h1" text={`${t(locale, "heroA")} ${t(locale, "heroB")}`} splitType="words" effect="rise" mask trigger="load" textAlign="left" />,
    [locale],
  );

  // Slow autoplay through the ranges. Holds while the thumbnails are hovered or focus is inside, when the tab is hidden, and for reduced motion.
  useEffect(() => {
    if (n < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (hold.current || document.hidden || Date.now() - last.current < 5000) return;
      last.current = Date.now();
      setI((v) => (v + 1) % n);
    }, 6500);
    return () => clearInterval(id);
  }, [n]);

  // The product leans toward the pointer in 3D; the transform is written straight to the element so it costs no re-render.
  const onMove = (e: React.PointerEvent) => {
    const r = stage.current?.getBoundingClientRect();
    if (!r || !kit.current || e.pointerType === "touch") return;
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    kit.current.style.transform = `perspective(1000px) rotateY(${x * 25}deg) rotateX(${-y * 20}deg) translate3d(${x * 24}px,${y * 16}px,0)`;
  };
  const onLeave = () => {
    if (kit.current) kit.current.style.transform = "";
  };

  if (!cur) return null;
  return (
    <section
      className="a-hero has-stage"
      aria-roledescription="carousel"
      aria-label={t(locale, "exploreRange")}
      onFocus={() => (hold.current = true)}
      onBlur={() => (hold.current = false)}
    >
      <div className="a-hero-bg" aria-hidden="true">
        {ranges.map((r, k) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={r.slug} className={k === i ? "on" : ""} src={r.image ?? `/img/range/${r.slug}.webp`} alt="" decoding="async" />
        ))}
      </div>
      <div className="a-hero-in">
        <div className="a-rule">
          {heading}
          <p>{t(locale, "heroTag")}</p>
          <p className="a-lead">{t(locale, "heroLead")}</p>
          <ul className="a-points">
            {(["heroPoint1", "heroPoint2", "heroPoint3"] as const).map((k) => (
              <li key={k}>{t(locale, k)}</li>
            ))}
          </ul>
          <div className="a-actions">
            <Cta light href={hrefFor(locale, "/products")}>{t(locale, "explore")}</Cta>
            <Cta light ghost href={hrefFor(locale, "/catalogue")}>{t(locale, "pdfCatalogue")}</Cta>
          </div>
          <div className="thumbs" role="tablist" aria-label={t(locale, "exploreRange")} onPointerEnter={() => (hold.current = true)} onPointerLeave={() => (hold.current = false)}>
            {ranges.map((r, k) => (
              <button key={r.slug} type="button" role="tab" aria-selected={k === i} aria-label={r.name} className={k === i ? "on" : ""} onClick={() => {
                  last.current = Date.now();
                  setI(k);
                }}>
                <Piece slug={r.slug} alt="" />
              </button>
            ))}
          </div>
        </div>

        <div
          ref={stage}
          className="a-stage"
          onPointerMove={onMove}
          onPointerLeave={onLeave}
          onPointerDown={(e) => (down.current = e.clientX)}
          onPointerUp={(e) => {
            if (down.current !== null && Math.abs(e.clientX - down.current) > 60) go(e.clientX < down.current ? 1 : -1);
            down.current = null;
          }}
        >
          <div ref={kit} className="kit">
            <div key={cur.slug} className="kit-piece kit-in">
              <div className="bob">
                <Piece slug={cur.slug} alt={cur.name} />
              </div>
            </div>
          </div>
          <button type="button" className="enlarge" onClick={() => setZoom(true)} aria-label={t(locale, "enlarge")}>
            <Expand />
          </button>
          <div className="hero-ctrl">
            <button type="button" className="icon-btn" onClick={() => go(-1)} aria-label={t(locale, "prev")}>
              <ArrowLeft />
            </button>
            <span className="counter">{pad(i + 1)} <i>/ {pad(n)}</i></span>
            <button type="button" className="icon-btn" onClick={() => go(1)} aria-label={t(locale, "next")}>
              <Arrow />
            </button>
          </div>
        </div>
      </div>

      <Modal open={zoom} onClose={() => setZoom(false)} label={cur.name} className="wide">
        <div className="zoom">
          <Piece slug={cur.slug} alt={cur.name} />
        </div>
      </Modal>
    </section>
  );
}
