import { loc } from "@/lib/api";
import { SizeChartsPage } from "@/components/ResourcePages";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  return <SizeChartsPage locale={await loc(params)} />;
}
