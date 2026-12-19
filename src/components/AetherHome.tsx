import Link from "next/link";
import { hrefFor, t, type Locale } from "@/lib/i18n";
import type { Card, Cat, Home } from "@/lib/types";
import { Photo } from "./Photo";
import { Arrow, ArrowUpRight } from "./Icons";
import SplitText from "./reactbits/SplitText/SplitText";
import { StatNumber } from "./StatNumber";
import { RangeMenu } from "./RangeMenu";
import { ProductDepth } from "./ProductDepth";
import { HangingTag } from "./HangingTag";

/** Primary button: solid pill with an arrow chip. `light` is for use over photos. */
function Cta({ href, children, light = false }: { href: string; children: React.ReactNode; light?: boolean }) {
  return (
    <Link className={`cta ${light ? "light" : ""}`} href={href}>
      <span>{children}</span>
      <i className="cta-arrow"><ArrowUpRight /></i>
    </Link>
  );
}

/** Secondary action: small caps text link with an arrow and a growing underline. */
function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link className="tlink" href={href}>
      <span>{children}</span>
      <Arrow />
    </Link>
  );
}

/** Underlined-rule section heading used by every home section. */
function Head({ children }: { children: string }) {
  return (
    <div className="a-head">
      <h2>{children.replace(/\.$/, "")}</h2>
    </div>
  );
}

export function AetherHero({ locale }: { locale: Locale }) {
  return (
    <section className="a-hero" aria-label={t(locale, "heroA")}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="a-hero-img" src="/img/home/macro.webp" alt="" />
      <div className="a-hero-in">
        <div className="a-rule">
          <SplitText tag="h1" text={`${t(locale, "heroA")} ${t(locale, "heroB")}`} splitType="words" effect="rise" mask trigger="load" textAlign="left" />
          <p>{t(locale, "heroTag")}</p>
          <Cta light href={hrefFor(locale, "/products")}>{t(locale, "explore")}</Cta>
        </div>
      </div>
    </section>
  );
}

/** Category rows: name, photo band and marquee on hover. */
export function RangeSection({ locale, ranges }: { locale: Locale; ranges: Cat[] }) {
  return (
    <section className="a-section a-narrow">
      <Head>{t(locale, "exploreRange")}</Head>
      <RangeMenu
        label={t(locale, "exploreRange")}
        items={ranges.map((r) => ({ text: r.name, link: hrefFor(locale, `/category/${r.slug}`), image: r.image ?? undefined, meta: String(r.count) }))}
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
export function Stats({ usps }: { usps: Home["usps"] }) {
  const real = usps.filter((u) => u.value > 0);
  const labels = new Set(real.map((u) => u.label.toLowerCase()));
  const items = [...real, ...FILLER.filter((f) => !labels.has(f.label.toLowerCase()))].slice(0, 4);
  return (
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
  );
}

/** Image on the left, copy on the right, small second image underneath. */
export function Feature({ locale }: { locale: Locale }) {
  return (
    <section className="a-section a-feature">
      <div className="a-feature-img">
        <Photo src="/img/home/workshop2.webp" alt="" sizes="(max-width: 900px) 100vw, 672px" />
      </div>
      <div className="a-feature-side">
        <div className="a-feature-copy">
          <h2>{t(locale, "manufacturingHeading")}</h2>
          <p>{t(locale, "manufacturingText")}</p>
          <Cta href={hrefFor(locale, "/manufacturing")}>{t(locale, "viewAll")}</Cta>
        </div>
        <Link href={hrefFor(locale, "/about-us")} className="a-media wide" aria-label={t(locale, "about")}>
          <Photo src="/img/home/workshop1.webp" alt="" sizes="415px" />
        </Link>
      </div>
    </section>
  );
}

export function Favorites({ locale, items }: { locale: Locale; items: Card[] }) {
  return (
    <section className="a-section">
      <Head>{t(locale, "catalogueHeading")}</Head>
      <ul className="a-cols a-cols-4">
        {items.slice(0, 4).map((p, k) => (
          <li key={p.id}>
            <Link href={hrefFor(locale, `/product/${p.slug}`)} className="a-media prod" aria-label={p.name}>
              <Photo src={p.images[0]} alt={p.name} label={p.category} priority={k < 2} sizes="(max-width: 900px) 50vw, 313px" />
            </Link>
            <TextLink href={hrefFor(locale, `/product/${p.slug}`)}>{p.name}</TextLink>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Featured products as a 3D depth carousel. */
export function Showcase({ locale, items }: { locale: Locale; items: Card[] }) {
  const slides = items
    .filter((p) => p.images[0])
    .map((p) => ({ image: p.images[0], name: p.name, category: p.category, href: hrefFor(locale, `/product/${p.slug}`) }));
  if (slides.length < 3) return null;
  return (
    <section className="a-section">
      <Head>{t(locale, "catalogueHeading")}</Head>
      <ProductDepth slides={slides} cta={t(locale, "explore")} />
    </section>
  );
}

export function Banner({ locale }: { locale: Locale }) {
  return (
    <section className="a-banner">
      <div className="a-banner-bg">
        <Photo src="/img/home/about.webp" alt="" sizes="100vw" />
      </div>
      <HangingTag />
      <div className="a-hero-in">
        <div className="a-rule">
          <h2>{t(locale, "freeDesign")}</h2>
          <p>{t(locale, "freeDesignText")}</p>
          <ul className="a-stack">
            <li>
              <Cta light href={hrefFor(locale, "/contact-us#inquiry")}>{t(locale, "contact")}</Cta>
            </li>
            <li>
              <Cta light href={hrefFor(locale, "/products")}>{t(locale, "allProducts")}</Cta>
            </li>
          </ul>
        </div>
      </div>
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
    <section className="a-section a-mid">
      <Head>{t(locale, "resources")}</Head>
      <ul className="a-cols a-cols-3">
        {TOOLS.map((x) => (
          <li key={x.key}>
            <Link href={hrefFor(locale, x.href)} className="a-media tall" aria-label={t(locale, x.key)}>
              <span className="a-bg" style={{ backgroundImage: `url(${x.img})`, backgroundPosition: x.pos }} />
            </Link>
            <h3>{t(locale, x.key)}</h3>
            <TextLink href={hrefFor(locale, x.href)}>{t(locale, "explore")}</TextLink>
          </li>
        ))}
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
            <TextLink href={hrefFor(locale, "/blog-standard")}>{t(locale, "viewAll")}</TextLink>
          </li>
          <li>
            <Link href={hrefFor(locale, "/about-us")} className="a-media journal-img" aria-label={t(locale, "about")}>
              <Photo src="/img/home/about.webp" alt="" sizes="(max-width: 900px) 100vw, 566px" />
            </Link>
            <h3>{t(locale, "about")}</h3>
            <TextLink href={hrefFor(locale, "/about-us")}>{t(locale, "viewAll")}</TextLink>
          </li>
        </ul>
      </div>
    </section>
  );
}
