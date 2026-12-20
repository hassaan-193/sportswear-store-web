import { loc } from "@/lib/api";
import { SizeChartsPage } from "@/components/ResourcePages";
import { seoMeta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return seoMeta("size-charts", (await params).locale);
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  return <SizeChartsPage locale={await loc(params)} />;
}
