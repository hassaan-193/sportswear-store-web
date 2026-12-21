import type { Metadata } from "next";
import { LOCALES, isLocale } from "@/lib/i18n";

type Row = { page_key: string; path: string; locale: string; title: string | null; description: string | null; keywords: string | null; og_image: string | null; canonical: string | null; noindex: boolean };
export type Seo = {
  settings: { site_name: string; title_suffix: string; default_description: string; default_og_image: string; allow_indexing: boolean; site_url: string; schema?: boolean; google_analytics_id?: string; search_console_code?: string; schema_article?: boolean; schema_logo?: string; schema_same_as?: string[]; schema_brand?: string };
  pages: Row[];
  entities?: { type: "product" | "category"; slug: string; en: { title: string | null; description: string | null }; de: { title: string | null; description: string | null }; keywords: string | null; noindex: boolean }[];
};

/** SEO text managed in the Laravel admin. Null when the admin is not configured or down, so pages fall back to their built-in metadata. */
export async function getSeo(): Promise<Seo | null> {
  const base = process.env.ADMIN_API_URL;
  if (!base) return null;
  try {
    const r = await fetch(`${base.replace(/\/$/, "")}/api/site/seo`, { next: { revalidate: 60 }, signal: AbortSignal.timeout(4000) });
    return r.ok ? ((await r.json()) as Seo) : null;
  } catch {
    return null;
  }
}

/** Metadata for one named page in one language, built from the admin's SEO manager. */
export async function seoMeta(key: string, locale: string): Promise<Metadata> {
  if (!isLocale(locale)) return {};
  const seo = await getSeo();
  const row = seo?.pages.find((p) => p.page_key === key && p.locale === locale);
  if (!seo || !row) return {};
  const s = seo.settings;
  const suffix = s.title_suffix.trim();
  const title = row.title ? (suffix ? `${row.title} ${suffix}` : row.title) : undefined;
  const description = row.description || s.default_description || undefined;
  const image = row.og_image || s.default_og_image || undefined;
  const site = s.site_url.replace(/\/$/, "");
  const self = `${site}/${locale}${row.path}`;
  const hide = row.noindex || !s.allow_indexing;
  return {
    metadataBase: site ? new URL(site) : undefined,
    ...(title ? { title: { absolute: title } } : {}),
    description,
    keywords: row.keywords || undefined,
    alternates: {
      canonical: row.canonical || self,
      languages: Object.fromEntries(LOCALES.map((l) => [l, `${site}/${l}${row.path}`])),
    },
    robots: hide ? { index: false, follow: false } : undefined,
    openGraph: { title: row.title ?? undefined, description, url: self, siteName: s.site_name, locale, type: "website", images: image ? [image] : undefined },
    twitter: { card: image ? "summary_large_image" : "summary", title: row.title ?? undefined, description, images: image ? [image] : undefined },
  };
}

/** Adds noindex to pages that have no SEO row of their own (products, categories) when the admin has indexing switched off. */
export async function seoHidden(): Promise<Metadata> {
  const seo = await getSeo();
  return seo && !seo.settings.allow_indexing ? { robots: { index: false, follow: false } } : {};
}

/** Search text for one product or category set in the admin. Returns only the fields that were filled in, so the page's own metadata stays for the rest. */
export async function entityMeta(type: "product" | "category", slug: string, locale: string, path: string): Promise<Metadata> {
  if (!isLocale(locale)) return {};
  const seo = await getSeo();
  const e = seo?.entities?.find((x) => x.type === type && x.slug === slug);
  if (!seo || !e) return {};
  const s = seo.settings;
  const site = s.site_url.replace(/\/$/, "");
  const l = locale === "de" ? e.de : e.en;
  const suffix = s.title_suffix.trim();
  const out: Metadata = {};
  if (l.title) out.title = { absolute: suffix ? `${l.title} ${suffix}` : l.title };
  if (l.description) out.description = l.description;
  if (e.keywords) out.keywords = e.keywords;
  if (e.noindex) out.robots = { index: false, follow: false };
  if (site) out.alternates = { canonical: `${site}/${locale}${path}`, languages: Object.fromEntries(LOCALES.map((x) => [x, `${site}/${x}${path}`])) };
  return out;
}

/** Structured data (schema.org) for search engines. Null when the admin SEO feed is not available. */
export async function schemaData(kind: "org" | "product" | "article", data: Record<string, unknown> = {}): Promise<object | null> {
  const seo = await getSeo();
  if (!seo || seo.settings.schema === false || !seo.settings.site_url) return null;
  const site = seo.settings.site_url.replace(/\/$/, "");
  const abs = (u: unknown) => (typeof u === "string" && u.startsWith("/") ? site + u : u);
  if (kind === "org") {
    return { "@context": "https://schema.org", "@type": "Organization", name: seo.settings.site_name, url: site, ...(seo.settings.schema_logo ? { logo: abs(seo.settings.schema_logo) } : {}), ...(seo.settings.schema_same_as?.length ? { sameAs: seo.settings.schema_same_as } : {}), ...(data.email ? { email: data.email } : {}), ...(data.phone ? { telephone: data.phone } : {}), ...(data.address ? { address: data.address } : {}) };
  }
  if (kind === "article") {
    if (seo.settings.schema_article === false) return null;
    return { "@context": "https://schema.org", "@type": "Article", headline: data.headline, ...(data.datePublished ? { datePublished: data.datePublished } : {}), ...(data.image ? { image: abs(data.image) } : {}), url: abs(data.url), mainEntityOfPage: abs(data.url), publisher: { "@type": "Organization", name: seo.settings.site_name, ...(seo.settings.schema_logo ? { logo: { "@type": "ImageObject", url: abs(seo.settings.schema_logo) } } : {}) } };
  }
  const crumbs = (data.crumbs as { name: string; url: string }[] | undefined) ?? [];
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Product", name: data.name, description: data.description, sku: data.sku, category: data.category, image: (data.images as string[] | undefined)?.slice(0, 4).map(abs), brand: { "@type": "Brand", name: seo.settings.schema_brand || seo.settings.site_name }, url: abs(data.url) },
      { "@type": "BreadcrumbList", itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: abs(c.url) })) },
    ],
  };
}

/** Renders a schema.org object as a JSON-LD script tag. */
export function jsonLd(data: object | null) {
  return data ? { __html: JSON.stringify(data).replace(/</g, "\\u003c") } : null;
}
