import { loc } from "@/lib/api";
import { PantonePage } from "@/components/ResourcePages";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  return <PantonePage locale={await loc(params)} />;
}
