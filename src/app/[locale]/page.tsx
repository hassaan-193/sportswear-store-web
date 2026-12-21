import { api } from "@/lib/api";
import { hrefFor, isLocale } from "@/lib/i18n";
import type { Cat, Home } from "@/lib/types";
import { Banner, Testimonials, Favorites, Feature, Journal, RangeSection, Resources, Showcase, Stats } from "@/components/AetherHome";
import { AetherHero } from "@/components/HeroRange";
import { Marquee } from "@/components/Marquee";
import { notFound } from "next/navigation";
import { jsonLd, schemaData, seoMeta } from "@/lib/seo";
import { getContent } from "@/lib/content";
import { cardsByCode } from "@/lib/data";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return seoMeta("home", (await params).locale);
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [home, cats, site] = await Promise.all([api<Home>("/home", locale), api<{ data: Cat[] }>("/categories", locale), getContent()]);
  // Admin-picked collection for the Favourites row; with none set the built-in row stays.
  const picked = site?.collections?.find((c) => c.on_home);
  const favs = picked ? cardsByCode(picked.codes, locale) : [];

  const hl = site?.home;
  const show = (k: string) => !hl?.hidden?.includes(k);
  const de = locale === "de";
  const customStats = hl?.stats?.length ? hl.stats.map((s, i) => ({ key: `c${i}`, value: s.value, suffix: s.suffix, label: de ? s.de : s.en })) : null;
  const org = jsonLd(await schemaData("org", { email: home.contact?.email, phone: home.contact?.phones?.[0], address: home.contact?.address }));

  return (
    <>
      {org ? <script type="application/ld+json" dangerouslySetInnerHTML={org} /> : null}
      <AetherHero ranges={cats.data} />
      <Marquee items={cats.data.map((r) => ({ name: r.name, href: hrefFor(locale, `/category/${r.slug}`) }))} />
      {show("stats") ? <Stats usps={customStats ?? home.usps} exact={!!customStats} /> : null}
      {show("range") ? <RangeSection locale={locale} ranges={cats.data} /> : null}
      {show("favourites") ? <Favorites locale={locale} items={favs.length >= 3 ? favs : home.featured} title={de ? hl?.favourites?.title_de || hl?.favourites?.title_en : hl?.favourites?.title_en} /> : null}
      {show("favourites") ? <Showcase locale={locale} items={home.featured.length >= 7 ? home.featured.slice(4) : home.featured} /> : null}
      {show("resources") ? <Resources locale={locale} /> : null}
      {show("feature") ? <Feature locale={locale} title={de ? hl?.feature?.title_de || hl?.feature?.title_en : hl?.feature?.title_en} text={de ? hl?.feature?.text_de || hl?.feature?.text_en : hl?.feature?.text_en} /> : null}
      <Banner locale={locale} override={site?.banner ?? null} />
      <Testimonials locale={locale} items={site?.testimonials ?? []} />
      {show("journal") ? <Journal locale={locale} /> : null}
    </>
  );
}
