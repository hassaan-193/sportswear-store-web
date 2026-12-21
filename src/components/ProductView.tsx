"use client";

import { useState } from "react";
import { hrefFor, t } from "@/lib/i18n";
import type { ProductFull } from "@/lib/types";
import { useQuote } from "@/lib/store";
import { Photo } from "./Photo";
import { HeartButton } from "./ProductCard";
import { Minus, Plus, Share } from "./Icons";
import { useUI } from "./ui";
import { useActions } from "./actions";

export type ProductOptions = { sizes: string[]; colours: { name: string; hex: string }[] };

export function ProductView({ p, options }: { p: ProductFull; options?: ProductOptions }) {
  const { locale } = useUI();
  const [shown, setShown] = useState(0);
  const [qty, setQty] = useState(1);
  const [size, setSize] = useState<string | undefined>();
  const [colour, setColour] = useState<string | undefined>();
  const inQuote = useQuote().some((i) => i.id === p.id);
  const act = useActions();

  return (
    <div className="pv">
      <div className="pv-gallery">
        <div className="pv-main tilt-card">
          <Photo src={p.images[shown]} alt={p.name} sizes="(max-width: 900px) 92vw, 560px" priority label={p.category} />
        </div>
        {p.images.length > 1 && (
          <div className="pv-thumbs">
            {p.images.map((src, i) => (
              <button
                key={src}
                className={i === shown ? "on" : ""}
                onMouseEnter={() => setShown(i)}
                onFocus={() => setShown(i)}
                onClick={() => setShown(i)}
                aria-label={`${p.name} ${i + 1}`}
              >
                <Photo src={src} alt="" sizes="96px" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="pv-info">
        <p className="eyebrow">{p.category} · {t(locale, "code")} #{p.code}</p>
        <h1 className="h1">{p.name}</h1>
        <p className="lead">{p.intro}</p>

        {options && options.sizes.length > 0 && (
          <div className="pv-opt">
            <span className="field-label">{locale === "de" ? "Größen" : "Sizes"}</span>
            <ul>
              {options.sizes.map((s) => (
                <li key={s}>
                  <button type="button" className={size === s ? "on" : ""} aria-pressed={size === s} onClick={() => setSize(size === s ? undefined : s)}>{s}</button>
                </li>
              ))}
            </ul>
          </div>
        )}
        {options && options.colours.length > 0 && (
          <div className="pv-opt">
            <span className="field-label">{locale === "de" ? "Farben" : "Colours"}</span>
            <ul>
              {options.colours.map((c) => (
                <li key={c.hex} className="has-dot">
                  <button type="button" className={colour === c.name ? "on" : ""} aria-pressed={colour === c.name} onClick={() => setColour(colour === c.name ? undefined : c.name)}>
                    <i style={{ background: c.hex }} aria-hidden="true" />
                    {c.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <label className="field-label">{t(locale, "qty")}</label>
        <div className="stepper" role="group">
          <button type="button" aria-label="-" onClick={() => setQty((v) => Math.max(1, v - 1))}><Minus /></button>
          <input inputMode="numeric" aria-label={t(locale, "qty")} value={qty} onChange={(e) => setQty(Number(e.target.value.replace(/\D/g, "")) || 1)} />
          <button type="button" aria-label="+" onClick={() => setQty((v) => Math.min(1_000_000, v + 1))}><Plus /></button>
        </div>

        <div className="row gap wrap-row">
          <button className="btn" onClick={() => act.quote(p.id, qty, { size, colour })}>
            <Plus /> {inQuote ? t(locale, "inQuote") : t(locale, "addToQuote")}
          </button>
          <HeartButton id={p.id} />
          <button className="icon-btn" aria-label={t(locale, "share")} onClick={() => act.share(hrefFor(locale, `/product/${p.slug}`), p.name)}>
            <Share />
          </button>
        </div>

        {p.details && (
          <section className="block">
            <h2>{t(locale, "details")}</h2>
            <p>{p.details}</p>
          </section>
        )}
        {p.quality.length > 0 && (
          <section className="block">
            <h2>{t(locale, "quality")}</h2>
            <ul className="ticks">
              {p.quality.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
