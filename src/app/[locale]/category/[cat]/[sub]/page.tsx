import { notFound } from "next/navigation";
import { api } from "@/lib/api";
import { CatalogView } from "@/components/CatalogView";
import { hrefFor, isLocale, t } from "@/lib/i18n";
import type { Cat } from "@/lib/types";

import type { Metadata } from "next";
import { entityMeta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; cat: string; sub: string }> }): Promise<Metadata> {
  const { locale, cat, sub } = await params;
  return entityMeta("category", sub, locale, `/category/${cat}/${sub}`);
}

export default async function SubCategory({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; cat: string; sub: string }>;
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { locale, cat, sub } = await params;
  if (!isLocale(locale)) notFound();
  const { q, page } = await searchParams;
  const { data } = await api<{ data: Cat[] }>("/categories", locale);
  const top = data.find((c) => c.slug === cat);
  const child = top?.children.find((c) => c.slug === sub);
  if (!top || !child) notFound();

  return (
    <CatalogView
      locale={locale}
      basePath={`/category/${cat}/${sub}`}
      category={sub}
      q={q}
      page={Math.max(1, Number(page) || 1)}
      title={child.name}
      crumbs={[
        { href: hrefFor(locale), label: t(locale, "home") },
        { href: hrefFor(locale, "/products"), label: t(locale, "catalogue") },
        { href: hrefFor(locale, `/category/${cat}`), label: top.name },
        { label: child.name },
      ]}
    />
  );
}
