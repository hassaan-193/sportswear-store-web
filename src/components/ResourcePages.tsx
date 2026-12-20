import Link from "next/link";
import type { ReactNode } from "react";
import { hrefFor, t, type Locale } from "@/lib/i18n";
import { Arrow, ArrowUpRight } from "./Icons";
import { Crumbs } from "./CatalogView";
import { getContent, pick } from "@/lib/content";

const EMAIL = "euro@mreuro.biz";
const R = "/img/resources";

function Shell({ locale, title, children }: { locale: Locale; title: string; children: ReactNode }) {
  return (
    <div className="wrap section inside info">
      <Crumbs items={[{ href: hrefFor(locale), label: t(locale, "home") }, { label: title }]} />
      {children}
    </div>
  );
}
const H1 = ({ children }: { children: ReactNode }) => <h1 className="kinetic">{children}<span className="dot">.</span></h1>;

function Gallery({ files, alt, className = "" }: { files: string[]; alt: string; className?: string }) {
  return (
    <div className={`gallery ${className}`}>
      {files.map((f, i) => (
        <a key={f} href={`${R}/${f}`} target="_blank" rel="noopener">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${R}/${f}`} loading="lazy" alt={`${alt} ${i + 1}`} />
        </a>
      ))}
    </div>
  );
}

export function SizeChartsPage({ locale }: { locale: Locale }) {
  const title = t(locale, "sizeCharts");
  return (
    <Shell locale={locale} title={title}>
      <section className="resource-story">
        <div>
          <H1>{title}</H1>
          <h2>For Size Chart</h2>
          <p>You can send us your own Custom Size Chart. For Our Size Chart , Send email request on {EMAIL}</p>
          <div className="loom-actions">
            <a className="btn white" href={`mailto:${EMAIL}?subject=${encodeURIComponent(title)}`}>{EMAIL} <ArrowUpRight /></a>
            <Link className="textlink" href={hrefFor(locale, "/contact-us#inquiry")}>{t(locale, "contact")} <Arrow /></Link>
          </div>
        </div>
        <div className="phase-photo measure" aria-hidden="true" />
      </section>
    </Shell>
  );
}

export function GraphicsPage({ locale }: { locale: Locale }) {
  const title = t(locale, "graphics");
  return (
    <Shell locale={locale} title={title}>
      <H1>{title}</H1>
      <Gallery files={["graphics.png", "fonts.jpg"]} alt={title} className="gallery-top" />
    </Shell>
  );
}

export function SamplesPage({ locale }: { locale: Locale }) {
  const title = t(locale, "samples");
  return (
    <Shell locale={locale} title={title}>
      <section className="resource-story samples-intro">
        <div>
          <H1>{title}</H1>
          <h2>It Is Just An Effective Means Of Communication</h2>
          <p>No special requirements.Don’t worry, for a custom factory, we will collect a considerable number of high-quality work as free samples for customers’ reference.</p>
          <h2>Important In Communication</h2>
          <p>Opportunities for mutual understanding and cooperation.In the most important confirmation details, we will talk to the interested customers Confirm the important information he needs, such as hatshape/fabric/craft/front page/tail buckle/sweatband etc.</p>
          <Link className="btn white" href={hrefFor(locale, "/contact-us#inquiry")}>{t(locale, "contact")} <Arrow /></Link>
        </div>
        <div className="fabric" aria-hidden="true"><span className="gear-3" /><span className="gear-4" /></div>
      </section>
      <Gallery files={["sportswear.jpg", "bags.jpg", "gloves.jpg"]} alt={title} className="samples-gallery" />
    </Shell>
  );
}

export function PantonePage({ locale }: { locale: Locale }) {
  const title = "Pantone";
  const files = Array.from({ length: 10 }, (_, i) => `pantone-${String(i + 1).padStart(2, "0")}.jpg`);
  return (
    <Shell locale={locale} title={title}>
      <H1>{title}</H1>
      <Gallery files={files} alt={title} />
    </Shell>
  );
}

export const POST = {
  slug: "team-pack-deals-private-label-sportswear",
  title: "Team Pack Deals & Private Label Sportswear",
  intro: "Kit out your whole squad and brand it as your own. Our team pack deals and private-label service combine custom design, Mr. EURO Manufacturing Company team in Sialkot – Pakistan will make your logo, tags and labels and custom sizes. A one-stop source for tailor-made uniforms, jerseys, bags and gloves with your brand name.",
  body: [
    ["h", "Team Pack Deals Manufacturer from Pakistan Kit the Whole Squad Maker."],
    ["p", "Bundle everything a team needs at a better price. Our team pack deals cover baseball, American football, basketball and soccer – jerseys, pants/shorts and accessories together."],
    ["h", "Customize Your Design at Mr. EURO Manufacturing Company"],
    ["p", "Every pack is built to your design – team colors, names, numbers and artwork – with your logo, sponsor tags and woven/printed labels."],
    ["h", "Custom Sizes for Every Player"],
    ["p", "From youth to adult and plus sizes, each item in the pack is made to your roster’s measurements."],
    ["h", "Private Label Sportswear Supplier in Sialkot"],
    ["h", "Your Brand Name"],
    ["p", "Sell tailor-made sportswear as your own line – a one-stop source for uniforms, jerseys, bags and gloves with your brand name, neck tags and care labels."],
    ["h", "Logo, Tags & Labels"],
    ["p", "We add your logo and supply woven or printed tags and labels so every garment carries your branding."],
    ["h", "Manufacturer-Direct Pricing"],
    ["p", "Because we are the manufacturer and exporter, your team packs and private-label runs come at factory-direct prices."],
    ["h", "Countries We Export To"],
    ["h", "United States"],
    ["p", "The USA is our largest export market for custom baseball, American football and basketball uniforms, jerseys and teamwear."],
    ["h", "Canada"],
    ["p", "We supply Canadian teams, schools and clubs with made-to-order sportswear and team pack deals."],
    ["h", "Australia"],
    ["p", "Australian clubs order custom uniforms, jerseys and activewear with their own logos, tags and labels."],
    ["h", "United Kingdom"],
    ["p", "UK teams and resellers source private-label sportswear and teamwear from our factory."],
    ["h", "Germany"],
    ["p", "German distributors and clubs buy our sublimated jerseys, uniforms and tracksuits at factory-direct prices."],
    ["h", "Worldwide"],
    ["p", "From Europe to the Middle East, Asia and beyond, we export tailor-made sportswear, bags and gloves under your brand."],
    ["h", "Frequently Asked Questions"],
    ["h", "What sports do team pack deals cover?"],
    ["p", "Baseball, American football, basketball, soccer and more – jerseys, pants/shorts and accessories bundled together."],
    ["h", "Can I customize the design, logo, tags and labels?"],
    ["p", "Yes, every pack is built to your design with your logo, sponsor tags and woven/printed labels."],
    ["h", "Do you offer custom sizes?"],
    ["p", "Yes, from youth to adult and plus sizes, made to your roster’s measurements."],
    ["h", "What is private label sportswear?"],
    ["p", "We make tailor-made sportswear that you sell under your own brand name, with your tags and care labels."],
    ["h", "Is it cheaper to order a team pack?"],
    ["p", "Yes, team pack deals and private-label runs come at manufacturer-direct, bundled pricing."],
  ] as ["h" | "p", string][],
};

export async function BlogIndexPage({ locale }: { locale: Locale }) {
  const title = t(locale, "blog");
  const more = (await getContent())?.posts ?? [];
  return (
    <Shell locale={locale} title={title}>
      <H1>{title}</H1>
      <Link href={hrefFor(locale, `/${POST.slug}`)} className="press-card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${R}/team-pack-1.jpg`} alt="" />
        <div>
          <h2>{POST.title} <ArrowUpRight /></h2>
          <p>{POST.intro}</p>
        </div>
      </Link>
      {more.map((m) => {
        const l = pick(m, locale);
        return (
          <Link key={m.slug} href={hrefFor(locale, `/blog/${m.slug}`)} className="press-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {m.cover && <img src={m.cover} alt="" />}
            <div>
              <h2>{l.title} <ArrowUpRight /></h2>
              <p>{l.excerpt}</p>
            </div>
          </Link>
        );
      })}
    </Shell>
  );
}

export function BlogPostPage({ locale }: { locale: Locale }) {
  return (
    <div className="wrap section inside info">
      <Crumbs items={[{ href: hrefFor(locale), label: t(locale, "home") }, { href: hrefFor(locale, "/blog-standard"), label: t(locale, "blog") }, { label: POST.title }]} />
      <H1>{POST.title}</H1>
      <div className="journal">
        <article className="prose">
          <p>{POST.intro}</p>
          {POST.body.map(([k, v], i) => (k === "h" ? <h2 key={i}>{v}</h2> : <p key={i}>{v}</p>))}
          <div className="loom-actions">
            <Link className="btn white" href={hrefFor(locale, "/category/team-packs")}>Team packs <Arrow /></Link>
          </div>
        </article>
        <Gallery files={["team-pack-1.jpg", "team-pack-2.jpg", "team-pack-3.jpg"]} alt={POST.title} />
      </div>
    </div>
  );
}
