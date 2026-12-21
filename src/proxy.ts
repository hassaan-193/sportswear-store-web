import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

type Rule = { from: string; to: string; code: number };

// Redirects set in the Laravel admin (SEO > Redirects). Kept for a minute so a page view
// never waits on the admin. If the admin is unset or unreachable, nothing is redirected.
let cache: { at: number; rules: Map<string, Rule> } | null = null;

async function rules(): Promise<Map<string, Rule>> {
  const base = process.env.ADMIN_API_URL;
  if (!base) return new Map();
  if (cache && Date.now() - cache.at < 60_000) return cache.rules;
  const map = new Map<string, Rule>();
  try {
    const res = await fetch(`${base.replace(/\/$/, "")}/api/site/redirects`, { signal: AbortSignal.timeout(1500) });
    if (res.ok) {
      const j = (await res.json()) as { redirects?: Rule[] };
      for (const r of j.redirects ?? []) map.set(r.from, r);
    }
  } catch {
    if (cache) return cache.rules;
  }
  cache = { at: Date.now(), rules: map };
  return map;
}

export async function proxy(request: NextRequest) {
  const map = await rules();
  if (!map.size) return NextResponse.next();
  const path = request.nextUrl.pathname.replace(/\/+$/, "") || "/";
  const bare = path.replace(/^\/(en|de)(?=\/|$)/, "") || "/";
  const hit = map.get(path) ?? map.get(bare);
  if (!hit) return NextResponse.next();
  const dest = /^https?:\/\//.test(hit.to) ? new URL(hit.to) : new URL(hit.to, request.url);
  if (dest.origin === request.nextUrl.origin && dest.pathname.replace(/\/+$/, "") === path) return NextResponse.next();
  return NextResponse.redirect(dest, hit.code === 302 ? 302 : 301);
}

export const config = {
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
