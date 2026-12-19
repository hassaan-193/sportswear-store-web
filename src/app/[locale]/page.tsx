import { api } from "@/lib/api";
import { isLocale } from "@/lib/i18n";
import type { Cat, Home } from "@/lib/types";
import { AetherHero, Banner, Favorites, Feature, Journal, RangeSection, Resources, Showcase, Stats } from "@/components/AetherHome";
import { notFound } from "next/navigation";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [home, cats] = await Promise.all([api<Home>("/home", locale), api<{ data: Cat[] }>("/categories", locale)]);

  return (
    <>
      <AetherHero locale={locale} />
      <Stats usps={home.usps} />
      <RangeSection locale={locale} ranges={cats.data} />
      <Feature locale={locale} />
      <Favorites locale={locale} items={home.featured} />
      <Showcase locale={locale} items={home.featured.length >= 7 ? home.featured.slice(4) : home.featured} />
      <Banner locale={locale} />
      <Resources locale={locale} />
      <Journal locale={locale} />
    </>
  );
}
