import { notFound } from "next/navigation";
import { handle } from "./data";
import { isLocale, type Locale } from "./i18n";
import { getContent, paragraphs } from "./content";
import type { Cat } from "./types";

/** Reads the catalogue data (see data.ts). 404 becomes the Next.js not-found page. */
export async function api<T>(path: string, locale: Locale = "en"): Promise<T> {
  // Content edited in the admin is laid over the built-in data; with nothing set there, the site is unchanged.
  const c = await getContent();
  if (c) {
    const route = path.split("?")[0];
    const post = route.match(/^\/posts\/(.+)$/);
    const adminPost = post ? c.posts.find((p) => p.slug === post[1]) : undefined;
    if (adminPost) {
      const l = locale === "de" ? adminPost.de : adminPost.en;
      return { slug: adminPost.slug, title: l.title, excerpt: l.excerpt ?? "", cover: adminPost.cover, date: adminPost.date ?? "", body: paragraphs(l.body), minutes: l.minutes ?? 1 } as T;
    }
    const res0 = handle(path, locale);
    if (res0.status !== 404) {
      if (route === "/contact") return { ...(res0.body as object), ...contactOverlay(c) } as T;
      if (route === "/home") {
        const h = res0.body as { contact?: object };
        return { ...h, contact: { ...(h.contact ?? {}), ...contactOverlay(c) } } as T;
      }
      const meta = c.category_meta;
      if (route === "/categories" && meta && Object.keys(meta).length) {
        const body = res0.body as { total: number; data: Cat[] };
        const pick = (m: (typeof meta)[string] | undefined, k: "name" | "blurb") => (m ? (locale === "de" ? m.de : m.en)[k] : null);
        const data = body.data
          .filter((cat) => !meta[cat.slug]?.hidden)
          .map((cat, i) => ({ cat, i }))
          .sort((a, b) => (meta[a.cat.slug]?.position ?? 1000 + a.i) - (meta[b.cat.slug]?.position ?? 1000 + b.i) || a.i - b.i)
          .map(({ cat }) => ({
            ...cat,
            name: pick(meta[cat.slug], "name") || cat.name,
            blurb: pick(meta[cat.slug], "blurb") || cat.blurb,
            children: cat.children
              .filter((k) => !meta[k.slug]?.hidden)
              .map((k, i) => ({ k, i }))
              .sort((a, b) => (meta[a.k.slug]?.position ?? 1000 + a.i) - (meta[b.k.slug]?.position ?? 1000 + b.i) || a.i - b.i)
              .map(({ k }) => ({ ...k, name: pick(meta[k.slug], "name") || k.name })),
          }));
        return { ...body, data } as T;
      }
      if (route === "/catalogues" && c.catalogues.length) return c.catalogues.map((f) => ({ key: f.key, file: f.file, label: locale === "de" ? f.de : f.en })) as T;
      return res0.body as T;
    }
  }
  const res = handle(path, locale);
  if (res.status === 404) notFound();
  return res.body as T;
}

const contactOverlay = (c: NonNullable<Awaited<ReturnType<typeof getContent>>>) => ({
  ...(c.contact.email ? { email: c.contact.email } : {}),
  ...(c.contact.whatsapp ? { whatsapp: c.contact.whatsapp } : {}),
  ...(c.contact.phones.length ? { phones: c.contact.phones } : {}),
  ...(c.contact.address ? { address: c.contact.address } : {}),
});

export const BRAND = "Deeshawears";

/** Resolves the [locale] route param, or renders the 404 page for an unknown one. */
export async function loc(params: Promise<{ locale: string }>): Promise<Locale> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return locale;
}
