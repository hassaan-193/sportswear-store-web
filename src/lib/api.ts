import { notFound } from "next/navigation";
import { isLocale, type Locale } from "./i18n";

const ORIGIN = process.env.API_ORIGIN ?? "http://127.0.0.1:8765";

/** Server-side call to the Laravel API. 404 becomes the Next.js not-found page. */
export async function api<T>(path: string, locale: Locale = "en"): Promise<T> {
  const sep = path.includes("?") ? "&" : "?";
  const res = await fetch(`${ORIGIN}/api${path}${sep}locale=${locale}`, { cache: "no-store" });
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error(`API ${res.status} for ${path}`);
  return res.json() as Promise<T>;
}

export const BRAND = "Deeshawears";

/** Resolves the [locale] route param, or renders the 404 page for an unknown one. */
export async function loc(params: Promise<{ locale: string }>): Promise<Locale> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return locale;
}
