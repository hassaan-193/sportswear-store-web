import { loc } from "@/lib/api";
import { GraphicsPage } from "@/components/ResourcePages";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  return <GraphicsPage locale={await loc(params)} />;
}
