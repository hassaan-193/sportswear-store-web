import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { api } from "@/lib/api";
import { Crumbs } from "@/components/CatalogView";
import { ProductCard } from "@/components/ProductCard";
import { ProductView } from "@/components/ProductView";
import { hrefFor, isLocale, t } from "@/lib/i18n";
import { seoHidden } from "@/lib/seo";
import type { ProductFull } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const p = await api<ProductFull>(`/products/${slug}`, locale);
  return { title: p.name, description: p.intro, ...(await seoHidden()) };
}

export default async function ProductPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const p = await api<ProductFull>(`/products/${slug}`, locale);

  const crumbs = [
    { href: hrefFor(locale), label: t(locale, "home") },
    { href: hrefFor(locale, "/products"), label: t(locale, "products") },
    ...(p.parent_slug ? [{ href: hrefFor(locale, `/category/${p.parent_slug}`), label: p.parent_name ?? "" }] : []),
    { href: hrefFor(locale, `/category/${p.parent_slug ?? p.category_slug}${p.parent_slug ? `/${p.category_slug}` : ""}`), label: p.category },
    { label: p.name },
  ];

  return (
    <div className="wrap section">
      <Crumbs items={crumbs} />
      <ProductView p={p} />
      {p.related.length > 0 && (
        <section className="section">
          <h2 className="h2 reveal">{t(locale, "related")}</h2>
          <div className="grid">
            {p.related.map((r) => (
              <ProductCard key={r.id} p={r} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
