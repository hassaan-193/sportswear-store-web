import { api, loc } from "@/lib/api";
import type { Home } from "@/lib/types";
import { ManufacturingPage } from "@/components/ManufacturingPage";

export default async function Manufacturing({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await loc(params);
  const home = await api<Home>("/home", locale);
  return <ManufacturingPage locale={locale} steps={home.process} />;
}
