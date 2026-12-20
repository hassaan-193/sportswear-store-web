import { api, loc } from "@/lib/api";
import type { Home } from "@/lib/types";
import { ManufacturingPage } from "@/components/ManufacturingPage";
import { seoMeta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return seoMeta("manufacturing", (await params).locale);
}

export default async function Manufacturing({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await loc(params);
  const home = await api<Home>("/home", locale);
  return <ManufacturingPage locale={locale} steps={home.process} />;
}
