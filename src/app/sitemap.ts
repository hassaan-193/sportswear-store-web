import type { MetadataRoute } from "next";
import snapshot from "@/data/snapshot.json";
import { LOCALES } from "@/lib/i18n";
import { getSeo } from "@/lib/seo";
import { getContent } from "@/lib/content";

export const revalidate = 300;

const PAGES = ["", "/products", "/catalogue", "/manufacturing", "/about-us", "/contact-us", "/locations", "/samples", "/size-charts", "/graphics-fonts", "/pantone", "/blog-standard", "/team-pack-deals-private-label-sportswear"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [seo, content] = await Promise.all([getSeo(), getContent()]);
  if (seo && !seo.settings.allow_indexing) return [];
  const site = (seo?.settings.site_url || process.env.NEXT_PUBLIC_SITE_URL || "https://sportswear-store-web.vercel.app").replace(/\/$/, "");
  const hidden = new Set(seo?.pages.filter((p) => p.noindex).map((p) => `${p.locale}${p.path}`));
  const hiddenProducts = new Set(seo?.entities?.filter((e) => e.type === "product" && e.noindex).map((e) => e.slug));
  const alt = (path: string) => ({ languages: Object.fromEntries(LOCALES.map((l) => [l, `${site}/${l}${path}`])) });
  const products = (snapshot as unknown as { en: { products: { slug: string }[] } }).en.products;
  const out: MetadataRoute.Sitemap = [];
  for (const l of LOCALES) {
    for (const p of PAGES) if (!hidden.has(`${l}${p}`)) out.push({ url: `${site}/${l}${p}`, changeFrequency: p ? "monthly" : "weekly", priority: p ? 0.7 : 1, alternates: alt(p) });
    for (const pr of products) if (!hiddenProducts.has(pr.slug)) out.push({ url: `${site}/${l}/product/${pr.slug}`, changeFrequency: "monthly", priority: 0.6, alternates: alt(`/product/${pr.slug}`) });
    for (const pg of content?.pages ?? []) out.push({ url: `${site}/${l}/p/${pg.slug}`, changeFrequency: "yearly", priority: 0.4 });
    for (const po of content?.posts ?? []) out.push({ url: `${site}/${l}/blog/${po.slug}`, changeFrequency: "monthly", priority: 0.5 });
  }
  return out;
}
