import type { MetadataRoute } from "next";
import { getSeo } from "@/lib/seo";

export const revalidate = 60;

export default async function robots(): Promise<MetadataRoute.Robots> {
  const seo = await getSeo();
  const site = (seo?.settings.site_url || process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
  const open = !seo || seo.settings.allow_indexing;
  return {
    rules: open ? { userAgent: "*", allow: "/", disallow: "/api/" } : { userAgent: "*", disallow: "/" },
    sitemap: open && site ? `${site}/sitemap.xml` : undefined,
  };
}
