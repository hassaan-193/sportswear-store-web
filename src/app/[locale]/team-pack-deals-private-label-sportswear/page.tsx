import { loc } from "@/lib/api";
import { BlogPostPage } from "@/components/ResourcePages";
import { seoMeta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return seoMeta("team-pack-deals-private-label-sportswear", (await params).locale);
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  return <BlogPostPage locale={await loc(params)} />;
}
