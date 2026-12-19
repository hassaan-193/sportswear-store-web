import { readToken, wav } from "@/lib/captcha";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(req: Request) {
  const code = readToken(new URL(req.url).searchParams.get("token"));
  if (!code) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(wav(code)), { headers: { "Content-Type": "audio/wav", "Cache-Control": "no-store" } });
}
