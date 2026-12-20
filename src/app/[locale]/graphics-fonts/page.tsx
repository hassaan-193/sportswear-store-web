import { loc } from "@/lib/api";
import { GraphicsPage } from "@/components/ResourcePages";
import { seoMeta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return seoMeta("graphics-fonts", (await params).locale);
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  return <GraphicsPage locale={await loc(params)} />;
}
