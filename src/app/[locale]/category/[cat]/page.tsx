import { notFound } from "next/navigation";
import { api } from "@/lib/api";
import { CatalogView } from "@/components/CatalogView";
import { hrefFor, isLocale, t } from "@/lib/i18n";
import type { Cat } from "@/lib/types";

import type { Metadata } from "next";
import { entityMeta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; cat: string }> }): Promise<Metadata> {
  const { locale, cat } = await params;
  return entityMeta("category", cat, locale, `/category/${cat}`);
}

export default async function Category({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; cat: string }>;
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { locale, cat } = await params;
  if (!isLocale(locale)) notFound();
  const { q, page } = await searchParams;
  const { data } = await api<{ data: Cat[] }>("/categories", locale);
  const top = data.find((c) => c.slug === cat);
  if (!top) notFound();

  return (
    <CatalogView
      locale={locale}
      basePath={`/category/${cat}`}
      category={cat}
      q={q}
      page={Math.max(1, Number(page) || 1)}
      title={top.name}
      crumbs={[
        { href: hrefFor(locale), label: t(locale, "home") },
        { href: hrefFor(locale, "/products"), label: t(locale, "catalogue") },
        { label: top.name },
      ]}
    />
  );
}
