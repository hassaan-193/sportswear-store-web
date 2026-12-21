import Link from "next/link";
import type { ReactNode } from "react";
import { hrefFor, t, type Locale } from "@/lib/i18n";
import type { Card, Cat, Home } from "@/lib/types";
import { Photo } from "./Photo";
import { Cta, TextLink } from "./Cta";
import { CatalogueCarousel } from "./CatalogueCarousel";
import { StatNumber } from "./StatNumber";
import { RangeMenu } from "./RangeMenu";
import { ProductDepth } from "./ProductDepth";
import { HangingTag } from "./HangingTag";
import type { SiteContent } from "@/lib/content";

/** Underlined-rule section heading used by every home section. */
function Head({ children, aside }: { children: string; aside?: ReactNode }) {
  return (
    <div className="a-head">
      <h2>{children.replace(/\.$/, "")}</h2>
      {aside}
    </div>
  );
}

/** Category rows: name, photo band and marquee on hover. */
export function RangeSection({ locale, ranges }: { locale: Locale; ranges: Cat[] }) {
  return (
    <section className="a-section a-range-sec">
      <Head aside={<TextLink href={hrefFor(locale, "/products")}>{t(locale, "viewAll")}</TextLink>}>{t(locale, "exploreRange")}</Head>
      <RangeMenu
        label={t(locale, "exploreRange")}
        items={ranges.map((r) => ({ text: r.name, link: hrefFor(locale, `/category/${r.slug}`), image: r.image ?? `/img/range/${r.slug}.webp`, meta: String(r.count) }))}
      />
    </section>
  );
}

// Placeholder figures that fill the strip up to four. Replace with real numbers (or have the API send four).
const FILLER: Home["usps"] = [
  { key: "f-teams", value: 500, suffix: "+", label: "Teams outfitted" },
  { key: "f-countries", value: 30, suffix: "+", label: "Countries shipped to" },
  { key: "f-designs", value: 1000, suffix: "+", label: "Custom designs made" },
  { key: "f-years", value: 10, suffix: "+", label: "Years of experience" },
];

/** Four stats in one consistent style: API numbers first (zeros skipped), then placeholders. Digits roll up on scroll. */
export function Stats({ usps, exact }: { usps: Home["usps"]; exact?: boolean }) {
  const real = usps.filter((u) => u.value > 0 || exact);
  const labels = new Set(real.map((u) => u.label.toLowerCase()));
  const items = exact ? real : [...real, ...FILLER.filter((f) => !labels.has(f.label.toLowerCase()))].slice(0, 4);
  // Selling points without a figure ("No minimum order", "Direct shipping"...) are not stats, so they get their own ticked row.
  const points = exact ? [] : usps.filter((u) => u.value <= 0);
  return (
    <div className="a-band">
     <div className="a-panel">
      <section className="a-stats" aria-label="Why us">
        {items.map((u) => (
          <div key={u.key} className="a-stat">
            <b>
              <StatNumber value={u.value} suffix={u.suffix} />
            </b>
            <span>{u.label}</span>
          </div>
        ))}
      </section>
      {points.length > 0 && (
        <ul className="a-why" style={{ ["--n" as string]: points.length }}>
          {points.map((u) => (
            <li key={u.key}>
              <svg viewBox="0 0 48 48" aria-hidden="true">
                <circle cx="24" cy="24" r="20" />
                <path d="m15 25 7 7 12-15" />
              </svg>
              <span>{u.label}</span>
            </li>
          ))}
        </ul>
      )}
     </div>
    </div>
  );
}

/** Image on the left, copy on the right, small second image underneath. */
export function Feature({ locale, title, text }: { locale: Locale; title?: string; text?: string }) {
  return (
    <section className="a-section a-feature">
      <div className="a-feature-copy">
        <h2>{title || t(locale, "manufacturingHeading")}</h2>
        <p>{text || t(locale, "manufacturingText")}</p>
        <div className="a-feature-links">
          <Cta href={hrefFor(locale, "/manufacturing")}>{t(locale, "viewAll")}</Cta>
          <TextLink href={hrefFor(locale, "/about-us")}>{t(locale, "about")}</TextLink>
        </div>
      </div>
      <div className="a-feature-img">
        <Photo src="/img/home/macro.webp" alt="" sizes="(max-width: 900px) 100vw, 720px" />
      </div>
    </section>
  );
}

export function Favorites({ locale, items, title }: { locale: Locale; items: Card[]; title?: string }) {
  return <CatalogueCarousel locale={locale} items={items} title={(title || t(locale, "catalogueHeading")).replace(/\.$/, "")} />;
}

/** Featured products as a 3D depth carousel. */
export function Showcase({ locale, items }: { locale: Locale; items: Card[] }) {
  const slides = items
    .filter((p) => p.images[0])
    .map((p) => ({ id: p.id, image: p.images[0], name: p.name, category: p.category, href: hrefFor(locale, `/product/${p.slug}`) }));
  if (slides.length < 3) return null;
  return (
    <section className="a-section">
      <Head>{t(locale, "featured")}</Head>
      <ProductDepth slides={slides} cta={t(locale, "explore")} />
    </section>
  );
}

export function Banner({ locale, override }: { locale: Locale; override?: SiteContent["banner"] }) {
  const o = override ? (locale === "de" ? override.de : override.en) : null;
  const custom = o
    ? ([[o.b1, override!.u1], [o.b2, override!.u2]] as const).filter(([label, url]) => label && url).map(([label, url]) => ({ label: label as string, url: url as string }))
    : [];
  const go = (u: string) => (/^https?:\/\//.test(u) ? u : hrefFor(locale, u.replace(/^\/(en|de)(?=\/|$)/, "")));
  return (
    <section className="a-banner">
      <div className="a-banner-bg">
        {override?.image ? <img src={override.image} alt="" loading="lazy" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} /> : <Photo src="/img/home/about.webp" alt="" sizes="100vw" />}
      </div>
      <HangingTag />
      <div className="a-hero-in">
        <div className="a-rule">
          <h2>{o?.title ?? t(locale, "freeDesign")}</h2>
          <p>{o ? (o.text ?? "") : t(locale, "freeDesignText")}</p>
          <ul className="a-stack">
            {custom.length ? (
              custom.map((b) => (
                <li key={b.url + b.label}>
                  <Cta light href={go(b.url)}>{b.label}</Cta>
                </li>
              ))
            ) : (
              <>
                <li>
                  <Cta light href={hrefFor(locale, "/contact-us#inquiry")}>{t(locale, "contact")}</Cta>
                </li>
                <li>
                  <Cta light href={hrefFor(locale, "/products")}>{t(locale, "allProducts")}</Cta>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** Customer quotes managed in the admin. Renders nothing until at least one is active. */
export function Testimonials({ locale, items }: { locale: Locale; items: NonNullable<SiteContent["testimonials"]> }) {
  if (!items.length) return null;
  return (
    <section className="a-section">
      <Head>{locale === "de" ? "Kundenstimmen" : "What buyers say"}</Head>
      <ul className="a-quotes">
        {items.slice(0, 6).map((q) => (
          <li key={q.name + q.en}>
            <span className="a-stars" aria-label={`${q.rating} / 5`}>{"★".repeat(q.rating)}{"☆".repeat(5 - q.rating)}</span>
            <blockquote>{locale === "de" ? q.de : q.en}</blockquote>
            <b>{q.name}</b>
            {q.role ? <small>{q.role}</small> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

const TOOLS = [
  { href: "/samples", key: "samples", img: "/img/home/workshop2.webp", pos: "12% 66%" },
  { href: "/size-charts", key: "sizeCharts", img: "/img/home/workshop2.webp", pos: "15% 33%" },
  { href: "/graphics-fonts", key: "graphics", img: "/img/home/workshop1.webp", pos: "84% 0%" },
] as const;

export function Resources({ locale }: { locale: Locale }) {
  return (
    <section className="a-section a-mid tint">
      <Head aside={<TextLink href={hrefFor(locale, "/contact-us#inquiry")}>{t(locale, "freeDesign")}</TextLink>}>{t(locale, "resources")}</Head>
      <ul className="a-cols a-cols-4">
        {TOOLS.map((x) => (
          <li key={x.key}>
            <Link href={hrefFor(locale, x.href)} className="a-media tall" aria-label={t(locale, x.key)}>
              <span className="a-bg" style={{ backgroundImage: `url(${x.img})`, backgroundPosition: x.pos }} />
            </Link>
            <h3>{t(locale, x.key)}</h3>
            <p>{t(locale, `${x.key}Text`)}</p>
            <TextLink href={hrefFor(locale, x.href)}>{t(locale, "explore")}</TextLink>
          </li>
        ))}
        <li>
          <Link href={hrefFor(locale, "/catalogue")} className="a-media tall" aria-label={`PDF ${t(locale, "catalogue")}`}>
            <Photo src="/img/home/catalogue.jpg" alt="" sizes="(max-width: 900px) 50vw, 280px" />
          </Link>
          <h3>PDF {t(locale, "catalogue")}</h3>
          <p>{t(locale, "pdfText")}</p>
          <TextLink href={hrefFor(locale, "/catalogue")}>{t(locale, "explore")}</TextLink>
        </li>
      </ul>
    </section>
  );
}

export function Journal({ locale }: { locale: Locale }) {
  return (
    <section className="a-journal">
      <div className="a-mid">
        <Head>{t(locale, "blog")}</Head>
        <ul className="a-cols a-cols-2 loose">
          <li>
            <Link href={hrefFor(locale, "/blog-standard")} className="a-media journal-img" aria-label={t(locale, "blog")}>
              <Photo src="/img/catalog/15506-1.webp" alt="" sizes="(max-width: 900px) 100vw, 566px" />
            </Link>
            <h3>{t(locale, "manufacturingHeading")}</h3>
            <p>{t(locale, "manufacturingText")}</p>
            <Cta href={hrefFor(locale, "/blog-standard")}>{t(locale, "viewAll")}</Cta>
          </li>
          <li>
            <Link href={hrefFor(locale, "/about-us")} className="a-media journal-img" aria-label={t(locale, "about")}>
              <Photo src="/img/home/about.webp" alt="" sizes="(max-width: 900px) 100vw, 566px" />
            </Link>
            <h3>{t(locale, "about")}</h3>
            <p>{t(locale, "aboutText")}</p>
            <Cta href={hrefFor(locale, "/about-us")}>{t(locale, "viewAll")}</Cta>
          </li>
        </ul>
      </div>
    </section>
  );
}
