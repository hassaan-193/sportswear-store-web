import { loc } from "@/lib/api";
import { BlogPostPage } from "@/components/ResourcePages";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  return <BlogPostPage locale={await loc(params)} />;
}
