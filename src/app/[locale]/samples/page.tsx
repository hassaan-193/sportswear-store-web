import { loc } from "@/lib/api";
import { SamplesPage } from "@/components/ResourcePages";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  return <SamplesPage locale={await loc(params)} />;
}
