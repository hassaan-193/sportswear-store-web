import { notFound } from "next/navigation";
import { api, BRAND } from "@/lib/api";
import { getContent } from "@/lib/content";
import { getSeo } from "@/lib/seo";
import Script from "next/script";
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
  const [contact, cats, site] = await Promise.all([api<Contact>("/contact", locale), api<{ data: Cat[] }>("/categories", locale), getContent()]);
  const seoSet = (await getSeo())?.settings;
  const gaId = /^(G|UA|GT)-[A-Za-z0-9-]+$/.test(seoSet?.google_analytics_id ?? "") ? seoSet!.google_analytics_id : "";
  const gscCode = /^[A-Za-z0-9_-]+$/.test(seoSet?.search_console_code ?? "") ? seoSet!.search_console_code : "";
  // Extra footer content from the admin. Empty by default, so the footer looks the same until something is added.
  const extra = {
    links: (site?.pages ?? []).filter((p) => p.in_footer).map((p) => ({ href: `/p/${p.slug}`, label: (locale === "de" ? p.de : p.en).title })),
    social: Object.entries(site?.social ?? {}).map(([label, url]) => ({ label, url })),
    note: site?.footer_note?.[locale] ?? "",
    hours: site?.contact.hours ?? "",
    menu: (site?.menus ?? []).filter((m) => m.where === "footer").map((m) => ({ url: m.url, new_tab: m.new_tab, label: locale === "de" ? m.de : m.en })),
  };
  const headerMenu = (site?.menus ?? []).filter((m) => m.where === "header").map((m) => ({ url: m.url, new_tab: m.new_tab, label: locale === "de" ? m.de : m.en }));
  const offer = site?.offers?.[0] ? (locale === "de" ? site.offers[0].de : site.offers[0].en) : "";

  return (
    <UIProvider locale={locale}>
      {gscCode ? <meta name="google-site-verification" content={gscCode} /> : null}
      {gaId ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
          <Script id="ga-init" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`}</Script>
        </>
      ) : null}
      <div id="top" />
      {offer ? <div className="a-announce" role="status">{offer}</div> : null}
      <Header brand={BRAND} cats={cats.data} menu={headerMenu} />
      <main id="main">{children}</main>
      <Footer brand={BRAND} contact={contact} cats={cats.data} extra={extra} />
      <Floating contact={contact} />
      <Dialogs />
      <Toast />
      <RevealObserver />
      <SmoothScroll />
      <AosInit />
    </UIProvider>
  );
}
