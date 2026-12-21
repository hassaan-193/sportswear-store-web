import type { Locale } from "@/lib/i18n";

type Loc = { title: string; excerpt?: string | null; body: string | null; minutes?: number };
export type SiteContent = {
  contact: { email: string; whatsapp: string; phones: string[]; address: string; hours: string };
  social: Record<string, string>;
  footer_note: Record<string, string>;
  pages: { slug: string; in_footer: boolean; en: Loc; de: Loc }[];
  posts: { slug: string; date: string | null; cover: string | null; en: Loc; de: Loc }[];
  catalogues: { key: string; file: string; en: string; de: string }[];
  banner?: { image: string | null; en: BannerLoc; de: BannerLoc; u1: string | null; u2: string | null } | null;
  testimonials?: { name: string; role: string; rating: number; en: string; de: string }[];
  collections?: { slug: string; on_home: boolean; codes: string[]; en: { name: string; intro: string | null }; de: { name: string; intro: string | null } }[];
  menus?: MenuItem[];
  offers?: { en: string; de: string }[];
  options?: Record<string, { sizes: string[]; colours: { name: string; hex: string }[] }>;
  category_meta?: Record<string, { en: { name: string | null; blurb: string | null }; de: { name: string | null; blurb: string | null }; position: number | null; hidden: boolean }>;
  home?: { hidden: string[]; stats: { value: number; suffix: string; en: string; de: string }[]; feature: { title_en?: string; title_de?: string; text_en?: string; text_de?: string }; favourites: { title_en?: string; title_de?: string } } | null;
};
export type BannerLoc = { title: string; text: string | null; b1: string | null; b2: string | null };
export type MenuItem = { where: "header" | "footer"; url: string; new_tab: boolean; en: string; de: string };

/** Website content managed in the Laravel admin. Null when the admin is not configured or down, so the site shows its built-in content unchanged. */
export async function getContent(): Promise<SiteContent | null> {
  const base = process.env.ADMIN_API_URL;
  if (!base) return null;
  try {
    const r = await fetch(`${base.replace(/\/$/, "")}/api/site/content`, { next: { revalidate: 60 }, signal: AbortSignal.timeout(4000) });
    return r.ok ? ((await r.json()) as SiteContent) : null;
  } catch {
    return null;
  }
}

/** Plain text from the admin to paragraphs. A line starting with "## " is a heading. */
export function paragraphs(text: string | null | undefined): string[] {
  return (text ?? "").split(/\r?\n\s*\r?\n/).map((p) => p.trim()).filter(Boolean);
}

export const pick = <T extends { en: unknown; de: unknown }>(row: T, locale: Locale) => (locale === "de" ? row.de : row.en) as T["en"];
