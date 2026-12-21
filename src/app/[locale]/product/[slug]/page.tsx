import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { api } from "@/lib/api";
import { Crumbs } from "@/components/CatalogView";
import { ProductCard } from "@/components/ProductCard";
import { ProductView } from "@/components/ProductView";
import { hrefFor, isLocale, t } from "@/lib/i18n";
import { entityMeta, jsonLd, schemaData, seoHidden } from "@/lib/seo";
import type { ProductFull } from "@/lib/types";
import { getContent } from "@/lib/content";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const p = await api<ProductFull>(`/products/${slug}`, locale);
  return { title: p.name, description: p.intro, ...(await seoHidden()), ...(await entityMeta("product", slug, locale, `/product/${slug}`)) };
}

export default async function ProductPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const [p, site] = await Promise.all([api<ProductFull>(`/products/${slug}`, locale), getContent()]);

  const crumbs = [
    { href: hrefFor(locale), label: t(locale, "home") },
    { href: hrefFor(locale, "/products"), label: t(locale, "products") },
    ...(p.parent_slug ? [{ href: hrefFor(locale, `/category/${p.parent_slug}`), label: p.parent_name ?? "" }] : []),
    { href: hrefFor(locale, `/category/${p.parent_slug ?? p.category_slug}${p.parent_slug ? `/${p.category_slug}` : ""}`), label: p.category },
    { label: p.name },
  ];

  const ld = jsonLd(
    await schemaData("product", {
      name: p.name,
      description: p.intro,
      sku: String(p.code),
      category: p.category,
      images: p.images,
      url: `/${locale}/product/${slug}`,
      crumbs: crumbs.map((c, i) => ({ name: c.label, url: "href" in c && c.href ? c.href : `/${locale}/product/${slug}` })),
    }),
  );

  return (
    <div className="wrap section">
      {ld ? <script type="application/ld+json" dangerouslySetInnerHTML={ld} /> : null}
      <Crumbs items={crumbs} />
      <ProductView p={p} options={site?.options?.[String(p.code)]} />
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
