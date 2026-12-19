import Link from "next/link";
import { api } from "@/lib/api";
import { hrefFor, isLocale, t } from "@/lib/i18n";
import type { Cat, Home } from "@/lib/types";
import { Hero } from "@/components/Hero";
import { RangeExplore } from "@/components/RangeExplore";
import { ProductCard } from "@/components/ProductCard";
import { ManufacturingSection, ResourcesSection } from "@/components/HomeSections";
import { Marquee } from "@/components/Marquee";
import { ArrowUpRight } from "@/components/Icons";
import { notFound } from "next/navigation";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [home, cats] = await Promise.all([api<Home>("/home", locale), api<{ data: Cat[] }>("/categories", locale)]);
  const ranges = cats.data;

  return (
    <>
      <Hero ranges={ranges} />
      <Marquee items={ranges.map((r) => ({ name: r.name, href: hrefFor(locale, `/category/${r.slug}`) }))} />

      <section className="wrap usps" aria-label="Why us">
        {home.usps.map((u, k) => (
          <div key={u.key} className="usp reveal">
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <circle cx="24" cy="24" r="20" />
              <path d="m15 25 7 7 12-15" />
            </svg>
            <p>
              <b>{u.value > 0 ? `${u.value}${u.suffix} ` : ""}</b>
              {u.label}
            </p>
            <span className="usp-n">0{k + 1}</span>
          </div>
        ))}
      </section>

      <RangeExplore ranges={ranges} />

      <section className="wrap section">
        <h2 className="h2 reveal">{t(locale, "catalogueHeading")}</h2>
        <div className="grid">
          {home.featured.map((p, k) => (
            <ProductCard key={p.id} p={p} priority={k < 4} />
          ))}
        </div>
        <p className="center">
          <Link className="btn ghost" href={hrefFor(locale, "/products")}>{t(locale, "allProducts")}</Link>
        </p>
      </section>

      <ResourcesSection locale={locale} />
      <ManufacturingSection locale={locale} />

      <section className="invit reveal">
        <div className="wrap invit-in">
          <div>
            <h2>{t(locale, "freeDesign")}</h2>
            <p>{t(locale, "freeDesignText")}</p>
          </div>
          <Link className="btn" href={hrefFor(locale, "/contact-us#inquiry")}>
            {t(locale, "contact")} <ArrowUpRight />
          </Link>
        </div>
      </section>
    </>
  );
}
