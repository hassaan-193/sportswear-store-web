"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { hrefFor, t } from "@/lib/i18n";
import type { Cat } from "@/lib/types";
import { Arrow, ArrowUpRight } from "./Icons";
import { useUI } from "./ui";

const shot = (slug: string) => `/img/range/${slug}.webp`;

/** Hover or focus a row and the preview swaps after a short 125 ms settle, so fast sweeps don't flicker. */
export function RangeExplore({ ranges }: { ranges: Cat[] }) {
  const { locale } = useUI();
  const [active, setActive] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    // Warm the cache so the swap never shows a half-loaded image.
    ranges.forEach((r) => {
      new window.Image().src = shot(r.slug);
    });
  }, [ranges]);

  const settle = (k: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setActive(k), 125);
  };

  return (
    <section className="wrap section explore">
      <div className="explore-head reveal">
        <h2 className="h2">{t(locale, "exploreRange")}</h2>
        <Link className="view-all" href={hrefFor(locale, "/products")}>
          {t(locale, "viewAll")} <Arrow />
        </Link>
      </div>
      <div className="explore-grid">
        <ul className="range-list">
          {ranges.map((r, k) => (
            <li key={r.slug} className="reveal">
              <Link
                href={hrefFor(locale, `/category/${r.slug}`)}
                className={k === active ? "on" : ""}
                onMouseEnter={() => settle(k)}
                onFocus={() => settle(k)}
              >
                <span className="range-name">{r.name}<sup className="range-count">{r.count}</sup></span>
                <ArrowUpRight />
              </Link>
            </li>
          ))}
        </ul>
        <div className="range-preview" aria-hidden="true">
          {ranges.map((r, k) => (
            <div key={r.slug} className={`range-shot ${k === active ? "on" : ""}`}>
              <Image src={shot(r.slug)} alt="" fill sizes="(max-width: 900px) 90vw, 724px" className="photo" priority={k === 0} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
