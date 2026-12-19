import { api, loc } from "@/lib/api";
import { t } from "@/lib/i18n";
import type { Contact } from "@/lib/types";
import { PageShell } from "@/components/PageShell";
import { InquiryForm } from "@/components/InquiryForm";

export default async function ContactPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ msg?: string }>;
}) {
  const locale = await loc(params);
  const { msg } = await searchParams;
  const c = await api<Contact>("/contact", locale);
  return (
    <PageShell locale={locale} title={t(locale, "contact")}>
      <div className="contact-grid">
        <address className="contact-card reveal">
          <a href={`mailto:${c.email}`}>{c.email}</a>
          {c.phones.map((p) => (
            <a key={p} href={`tel:${p.replace(/\s/g, "")}`}>{p}</a>
          ))}
          <a href={`https://wa.me/${c.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          <span>{c.address}</span>
        </address>
        <InquiryForm prefill={msg ?? ""} />
      </div>
    </PageShell>
  );
}
