import Link from "next/link";
import { api, loc } from "@/lib/api";
import { hrefFor, t } from "@/lib/i18n";
import type { CatalogueFile } from "@/lib/types";
import { PageShell } from "@/components/PageShell";
import { Download } from "@/components/Icons";
import { seoMeta } from "@/lib/seo";

// The PDF files are not bundled yet, so each card opens the inquiry form with the request prefilled.
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return seoMeta("catalogue", (await params).locale);
}

export default async function Catalogues({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await loc(params);
  const files = await api<CatalogueFile[]>("/catalogues", locale);
  return (
    <PageShell locale={locale} title={t(locale, "catalogue")}>
      <div className="res-grid">
        {files.map((f) => (
          <Link key={f.key} className="res reveal" href={hrefFor(locale, `/contact-us?msg=${encodeURIComponent(f.label)}#inquiry`)}>
            <Download />
            <span>{f.label}</span>
            <small>{t(locale, "requestPdf")}</small>
          </Link>
        ))}
      </div>
    </PageShell>
  );
}
