"use client";

import Link from "next/link";
import { useState } from "react";
import type { Card } from "@/lib/types";
import { hrefFor, t } from "@/lib/i18n";
import { useSaved } from "@/lib/store";
import { Photo } from "./Photo";
import { Heart, Expand, Plus } from "./Icons";
import { useUI } from "./ui";
import { useActions } from "./actions";

export function HeartButton({ id, className = "" }: { id: number; className?: string }) {
  const { locale } = useUI();
  const saved = useSaved().includes(id);
  const act = useActions();
  const [pop, setPop] = useState(false);
  return (
    <button
      type="button"
      className={`icon-btn heart ${saved ? "on" : ""} ${pop ? "pop" : ""} ${className}`}
      aria-pressed={saved}
      aria-label={t(locale, saved ? "unsave" : "save")}
      onClick={() => {
        if (act.save(id)) {
          setPop(true);
          setTimeout(() => setPop(false), 290);
        }
      }}
    >
      <Heart filled={saved} />
    </button>
  );
}

export function ProductCard({ p, priority = false }: { p: Card; priority?: boolean }) {
  const { locale, setQuickView } = useUI();
  const act = useActions();
  const href = hrefFor(locale, `/product/${p.slug}`);
  const hasAlt = p.images.length > 1;

  return (
    <article className="card reveal">
      <div className="card-frame">
        <Link href={href} className="card-media" aria-label={p.name}>
          <Photo src={p.images[0]} alt={p.name} priority={priority} label={p.category} />
          {hasAlt && (
            <span className="card-alt">
              <Photo src={p.images[1]} alt="" />
            </span>
          )}
        </Link>
        <HeartButton id={p.id} className="card-heart" />
        <div className="card-actions">
          <button type="button" className="pill" onClick={() => setQuickView(p.id)}>
            <Expand /> {t(locale, "quickView")}
          </button>
          <button type="button" className="pill solid" onClick={() => act.quote(p.id)}>
            <Plus /> {t(locale, "addToQuote")}
          </button>
        </div>
      </div>
      <div className="card-body">
        <p className="eyebrow">{p.category}</p>
        <h3 className="card-title">
          <Link href={href}>{p.name}</Link>
        </h3>
      </div>
    </article>
  );
}
