import type { ReactNode } from "react";
import { hrefFor, t, type Locale } from "@/lib/i18n";
import { Crumbs } from "./CatalogView";

export function PageShell({ locale, title, children }: { locale: Locale; title: string; children: ReactNode }) {
  return (
    <div className="wrap section page">
      <Crumbs items={[{ href: hrefFor(locale), label: t(locale, "home") }, { label: title }]} />
      <h1 className="h1 reveal">{title}</h1>
      {children}
    </div>
  );
}
