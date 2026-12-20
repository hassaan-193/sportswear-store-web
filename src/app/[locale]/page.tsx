import { api } from "@/lib/api";
import { hrefFor, isLocale } from "@/lib/i18n";
import type { Cat, Home } from "@/lib/types";
import { Banner, Favorites, Feature, Journal, RangeSection, Resources, Showcase, Stats } from "@/components/AetherHome";
import { AetherHero } from "@/components/HeroRange";
import { Marquee } from "@/components/Marquee";
import { notFound } from "next/navigation";
import { seoMeta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return seoMeta("home", (await params).locale);
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [home, cats] = await Promise.all([api<Home>("/home", locale), api<{ data: Cat[] }>("/categories", locale)]);

  return (
    <>
      <AetherHero ranges={cats.data} />
      <Marquee items={cats.data.map((r) => ({ name: r.name, href: hrefFor(locale, `/category/${r.slug}`) }))} />
      <Stats usps={home.usps} />
      <RangeSection locale={locale} ranges={cats.data} />
      <Favorites locale={locale} items={home.featured} />
      <Showcase locale={locale} items={home.featured.length >= 7 ? home.featured.slice(4) : home.featured} />
      <Resources locale={locale} />
      <Feature locale={locale} />
      <Banner locale={locale} />
      <Journal locale={locale} />
    </>
  );
}
