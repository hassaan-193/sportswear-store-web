import { loc } from "@/lib/api";
import { BlogIndexPage } from "@/components/ResourcePages";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  return <BlogIndexPage locale={await loc(params)} />;
}
