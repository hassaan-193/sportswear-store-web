import { handle } from "@/lib/data";
import { isLocale } from "@/lib/i18n";

export function GET(req: Request) {
  const u = new URL(req.url);
  const locale = u.searchParams.get("locale") ?? "en";
  const r = handle(`/selection?ids=${encodeURIComponent(u.searchParams.get("ids") ?? "")}`, isLocale(locale) ? locale : "en");
  return Response.json(r.body, { status: r.status });
}
