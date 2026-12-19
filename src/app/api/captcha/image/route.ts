import { readToken, svg } from "@/lib/captcha";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(req: Request) {
  const code = readToken(new URL(req.url).searchParams.get("token"));
  if (!code) return new Response("Not found", { status: 404 });
  return new Response(svg(code), { headers: { "Content-Type": "image/svg+xml", "Cache-Control": "no-store" } });
}
