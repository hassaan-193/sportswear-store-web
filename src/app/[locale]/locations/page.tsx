import { api, loc } from "@/lib/api";
import { t } from "@/lib/i18n";
import type { Country } from "@/lib/types";
import { PageShell } from "@/components/PageShell";

export default async function Locations({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await loc(params);
  const countries = await api<Country[]>("/countries", locale);
  return (
    <PageShell locale={locale} title={t(locale, "locations")}>
      <p className="muted">
        {locale === "de" ? "Wir liefern direkt ab Werk in diese Länder." : "We ship direct from the factory to these countries."}
      </p>
      <ul className="countries">
        {countries.map((c) => (
          <li key={c.name} className="reveal">
            <strong>{c.name}</strong>
            <span>{c.locales.map((l) => l.toUpperCase()).join(" · ")}</span>
          </li>
        ))}
      </ul>
    </PageShell>
  );
}
