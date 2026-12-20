import { loc } from "@/lib/api";
import { PantonePage } from "@/components/ResourcePages";
import { seoMeta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return seoMeta("pantone", (await params).locale);
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  return <PantonePage locale={await loc(params)} />;
}
