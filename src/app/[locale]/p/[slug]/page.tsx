import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { loc } from "@/lib/api";
import { getContent, paragraphs, pick } from "@/lib/content";
import { PageShell } from "@/components/PageShell";
import { seoHidden } from "@/lib/seo";

async function find(params: Promise<{ locale: string; slug: string }>) {
  const locale = await loc(params);
  const { slug } = await params;
  const page = (await getContent())?.pages.find((p) => p.slug === slug);
  if (!page) notFound();
  return { locale, page: pick(page, locale) };
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { page } = await find(params);
  return { title: page.title, ...(await seoHidden()) };
}

export default async function CustomPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, page } = await find(params);
  return (
    <PageShell locale={locale} title={page.title}>
      <div className="prose">
        {paragraphs(page.body).map((p, i) => (p.startsWith("## ") ? <h2 key={i} className="reveal">{p.slice(3)}</h2> : <p key={i} className="reveal">{p}</p>))}
      </div>
    </PageShell>
  );
}
