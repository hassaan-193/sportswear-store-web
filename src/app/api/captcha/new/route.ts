import { newToken } from "@/lib/captcha";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET() {
  return Response.json({ token: newToken().token }, { headers: { "Cache-Control": "no-store" } });
}
