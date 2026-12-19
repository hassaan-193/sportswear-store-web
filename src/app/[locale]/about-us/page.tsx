import { loc } from "@/lib/api";
import { AboutPage } from "@/components/AboutPage";

export default async function About({ params }: { params: Promise<{ locale: string }> }) {
  return <AboutPage locale={await loc(params)} />;
}
