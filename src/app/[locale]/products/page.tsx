import { notFound } from "next/navigation";
import { CatalogView } from "@/components/CatalogView";
import { hrefFor, isLocale, t } from "@/lib/i18n";
import { seoMeta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return seoMeta("products", (await params).locale);
}

export default async function Products({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { q, page } = await searchParams;
  return (
    <CatalogView
      locale={locale}
      basePath="/products"
      q={q}
      page={Math.max(1, Number(page) || 1)}
      title={q ? `“${q}”` : t(locale, "products")}
      crumbs={[{ href: hrefFor(locale), label: t(locale, "home") }, { label: t(locale, "catalogue") }]}
    />
  );
}
