import { notFound } from "next/navigation";
import { handle } from "./data";
import { isLocale, type Locale } from "./i18n";

/** Reads the catalogue data (see data.ts). 404 becomes the Next.js not-found page. */
export async function api<T>(path: string, locale: Locale = "en"): Promise<T> {
  const res = handle(path, locale);
  if (res.status === 404) notFound();
  return res.body as T;
}

export const BRAND = "Deeshawears";

/** Resolves the [locale] route param, or renders the 404 page for an unknown one. */
export async function loc(params: Promise<{ locale: string }>): Promise<Locale> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return locale;
}
