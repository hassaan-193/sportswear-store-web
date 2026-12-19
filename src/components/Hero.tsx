"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { hrefFor, t } from "@/lib/i18n";
import type { Cat } from "@/lib/types";
import { HeroGL } from "./HeroGL";
import { Piece } from "./Piece";
import { Arrow, ArrowLeft, Expand, File } from "./Icons";
import { Modal, useUI } from "./ui";

const pad = (n: number) => String(n).padStart(2, "0");

export function Hero({ ranges }: { ranges: Cat[] }) {
  const { locale } = useUI();
  const slides = useMemo(() => ranges, [ranges]);
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const kit = useRef<HTMLDivElement>(null);
  const down = useRef<number | null>(null);
  const n = slides.length;
  const cur = slides[i];
  const go = (d: number) => setI((v) => (v + d + n) % n);

  // The product leans toward the pointer in 3D.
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

  return (
    <section className="hero" aria-roledescription="carousel" aria-label={t(locale, "exploreRange")}>
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <h1 className="hero-title">
            <span className="line" style={{ ["--i" as string]: 0 }}>{t(locale, "heroA")}</span>
            <span className="line hot" style={{ ["--i" as string]: 1 }}>{t(locale, "heroB")}</span>
          </h1>
          <p className="hero-blurb">{t(locale, "heroTag")}</p>
          <div className="hero-actions">
            <Link className="btn" href={hrefFor(locale, "/products")}>
              {t(locale, "explore")} <Arrow />
            </Link>
            <Link className="btn ghost" href={hrefFor(locale, "/catalogue")}>
              <File /> {t(locale, "pdfCatalogue")}
            </Link>
          </div>
          <div className="thumbs" role="tablist" aria-label={t(locale, "exploreRange")}>
            {slides.map((r, k) => (
              <button key={r.slug} role="tab" aria-selected={k === i} aria-label={r.name} className={k === i ? "on" : ""} onClick={() => setI(k)}>
                <Piece slug={r.slug} alt="" />
              </button>
            ))}
          </div>
        </div>

        <div
          ref={stage}
          className="hero-stage"
          onPointerMove={onMove}
          onPointerLeave={onLeave}
          onPointerDown={(e) => (down.current = e.clientX)}
          onPointerUp={(e) => {
            if (down.current !== null && Math.abs(e.clientX - down.current) > 60) go(e.clientX < down.current ? 1 : -1);
            down.current = null;
          }}
        >
          <HeroGL />
          <div ref={kit} className="kit">
            <div key={cur.slug} className="kit-piece kit-in">
              <div className="bob">
                <Piece slug={cur.slug} alt={cur.name} />
              </div>
            </div>
          </div>
          <button className="enlarge" onClick={() => setZoom(true)} aria-label={t(locale, "enlarge")}>
            <Expand />
          </button>
          <div className="hero-ctrl">
            <button className="icon-btn" onClick={() => go(-1)} aria-label={t(locale, "prev")}>
              <ArrowLeft />
            </button>
            <span className="counter">{pad(i + 1)} <i>/ {pad(n)}</i></span>
            <button className="icon-btn" onClick={() => go(1)} aria-label={t(locale, "next")}>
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
