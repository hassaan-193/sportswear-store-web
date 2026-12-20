import type { Metadata } from "next";
import { LOCALES, isLocale } from "@/lib/i18n";

type Row = { page_key: string; path: string; locale: string; title: string | null; description: string | null; keywords: string | null; og_image: string | null; canonical: string | null; noindex: boolean };
export type Seo = {
  settings: { site_name: string; title_suffix: string; default_description: string; default_og_image: string; allow_indexing: boolean; site_url: string };
  pages: Row[];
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
