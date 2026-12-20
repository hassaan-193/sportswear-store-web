import { loc } from "@/lib/api";
import { BlogIndexPage } from "@/components/ResourcePages";
import { seoMeta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return seoMeta("blog-standard", (await params).locale);
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  return <BlogIndexPage locale={await loc(params)} />;
}
