import { loc } from "@/lib/api";
import { AboutPage } from "@/components/AboutPage";
import { seoMeta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return seoMeta("about-us", (await params).locale);
}

export default async function About({ params }: { params: Promise<{ locale: string }> }) {
  return <AboutPage locale={await loc(params)} />;
}
