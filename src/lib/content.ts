import type { Locale } from "@/lib/i18n";

type Loc = { title: string; excerpt?: string | null; body: string | null; minutes?: number };
export type SiteContent = {
  contact: { email: string; whatsapp: string; phones: string[]; address: string; hours: string };
  social: Record<string, string>;
  footer_note: Record<string, string>;
  pages: { slug: string; in_footer: boolean; en: Loc; de: Loc }[];
  posts: { slug: string; date: string | null; cover: string | null; en: Loc; de: Loc }[];
  catalogues: { key: string; file: string; en: string; de: string }[];
};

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
