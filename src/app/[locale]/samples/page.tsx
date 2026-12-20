import { loc } from "@/lib/api";
import { SamplesPage } from "@/components/ResourcePages";
import { seoMeta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return seoMeta("samples", (await params).locale);
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  return <SamplesPage locale={await loc(params)} />;
}
