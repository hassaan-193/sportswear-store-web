"use client";

import { useEffect, useRef } from "react";

/** Edge-to-edge brand wordmark on the footer's bottom edge. It eases up into place as the footer scrolls into view. */
export function FootMark({ brand }: { brand: string }) {
  const box = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = box.current;
    const mark = svg.current;
    if (!el || !mark || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cur = 0;
    let target = 0;
    let raf = 0;
    const paint = () => {
      cur += (target - cur) * 0.14;
      if (Math.abs(target - cur) < 0.001) cur = target;
      mark.style.transform = `translate3d(0, ${((1 - cur) * 42).toFixed(2)}%, 0)`;
      mark.style.opacity = (0.15 + cur * 0.85).toFixed(3);
      raf = cur === target ? 0 : requestAnimationFrame(paint);
    };
    const onScroll = () => {
      const vh = window.innerHeight;
      // Share of the wordmark that is on screen, so it is complete once the page is scrolled to the very bottom.
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh - r.top) / Math.max(r.height, 1)));
      target = p * p * (3 - 2 * p);
      if (!raf) raf = requestAnimationFrame(paint);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={box} className="foot-mark" aria-hidden="true">
      <svg ref={svg} viewBox="0 0 1000 96" preserveAspectRatio="xMidYMax meet">
        <text x="0" y="95" textLength="1000" lengthAdjust="spacingAndGlyphs">{brand.toUpperCase()}</text>
      </svg>
    </div>
  );
}
