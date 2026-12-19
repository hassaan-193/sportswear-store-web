import { notFound } from "next/navigation";
import { api, BRAND } from "@/lib/api";
import { LOCALES, isLocale } from "@/lib/i18n";
import type { Cat, Contact } from "@/lib/types";
import { UIProvider } from "@/components/ui";
import { Dialogs } from "@/components/Dialogs";
import { Floating, Footer, Header, Toast } from "@/components/Chrome";
import { RevealObserver } from "@/components/Reveal";
import { SmoothScroll } from "@/components/SmoothScroll";
import { AosInit } from "@/components/AosInit";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [contact, cats] = await Promise.all([api<Contact>("/contact", locale), api<{ data: Cat[] }>("/categories", locale)]);

  return (
    <UIProvider locale={locale}>
      <div id="top" />
      <Header brand={BRAND} cats={cats.data} />
      <main id="main">{children}</main>
      <Footer brand={BRAND} contact={contact} cats={cats.data} />
      <Floating contact={contact} />
      <Dialogs />
      <Toast />
      <RevealObserver />
      <SmoothScroll />
      <AosInit />
    </UIProvider>
  );
}
