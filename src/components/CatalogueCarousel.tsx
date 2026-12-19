"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { hrefFor, t, type Locale } from "@/lib/i18n";
import type { Card } from "@/lib/types";
import { Arrow, ArrowLeft } from "./Icons";
import { Cta } from "./Cta";
import { ProductCard } from "./ProductCard";

/**
 * Catalogue as a two-row carousel, like the original home page: previous / pause / next, a progress line and "View all".
 * Pages by one screen width, loops, autoplays (paused on hover, when the tab is hidden and for reduced motion).
 */
export function CatalogueCarousel({ locale, items, title }: { locale: Locale; items: Card[]; title: string }) {
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  const hover = useRef(false);
  const [playing, setPlaying] = useState(true);

  const sync = useCallback(() => {
    const el = track.current;
    const b = bar.current;
    if (!el || !b) return;
    const max = el.scrollWidth - el.clientWidth;
    const w = Math.min(1, el.clientWidth / Math.max(el.scrollWidth, 1));
    b.style.width = `${w * 100}%`;
    b.style.left = `${max > 0 ? (el.scrollLeft / max) * (1 - w) * 100 : 0}%`;
  }, []);

  const page = useCallback((dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    let left = el.scrollLeft + dir * el.clientWidth;
    if (dir > 0 && el.scrollLeft >= max - 4) left = 0;
    if (dir < 0 && el.scrollLeft <= 4) left = max;
    el.scrollTo({ left, behavior: "smooth" });
  }, []);

  useEffect(() => {
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, [sync]);

  useEffect(() => {
    if (!playing || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (!hover.current && !document.hidden) page(1);
    }, 4500);
    return () => clearInterval(id);
  }, [playing, page]);

  return (
    <section className="a-section tint">
      <div className="a-head">
        <h2>{title}</h2>
        <div className="a-ctls">
          <button type="button" className="a-ctl" onClick={() => page(-1)} aria-label={t(locale, "prev")}>
            <ArrowLeft />
          </button>
          <button type="button" className="a-ctl" onClick={() => setPlaying((v) => !v)} aria-label={t(locale, playing ? "pause" : "play")} aria-pressed={!playing}>
            {playing ? (
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
              </svg>
            )}
          </button>
          <button type="button" className="a-ctl" onClick={() => page(1)} aria-label={t(locale, "next")}>
            <Arrow />
          </button>
        </div>
      </div>
      <div className="a-cat-track" ref={track} onScroll={sync} onMouseEnter={() => (hover.current = true)} onMouseLeave={() => (hover.current = false)}>
        {items.map((p, k) => (
          <ProductCard key={p.id} p={p} priority={k < 4} />
        ))}
      </div>
      <div className="a-cat-foot">
        <span className="a-cat-bar" aria-hidden="true">
          <i ref={bar} />
        </span>
      </div>
      <div className="a-cat-more">
        <Cta href={hrefFor(locale, "/products")}>{t(locale, "viewAll")}</Cta>
      </div>
    </section>
  );
}
