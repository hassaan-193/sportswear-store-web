import snapshot from "@/data/snapshot.json";
import type { Card, CatalogueFile, Cat, Contact, Country, Home, PostFull, ProductFull, Sel } from "./types";
import type { Locale } from "./i18n";

/**
 * The catalogue lives in src/data/snapshot.json (a copy of what the Laravel API served), so the site needs no backend.
 * Edit that file, or replace this module with a database, to change products.
 */
type Store = {
  home: Home;
  categories: { total: number; data: Cat[] };
  contact: Contact;
  countries: Country[];
  catalogues: CatalogueFile[];
  products: Card[];
  detail: Record<string, ProductFull>;
  posts: Record<string, PostFull>;
};

const STORE = snapshot as unknown as Record<Locale, Store>;

export type Result = { status: number; body: unknown };
const ok = (body: unknown): Result => ({ status: 200, body });
const missing: Result = { status: 404, body: { message: "Not found" } };

const includes = (value: string, term: string) => value.toLowerCase().includes(term);

/** Search matches the name, category and intro in the shown language and in English, so "jersey" finds German listings too. */
const english = new Map(STORE.en.products.map((p) => [p.id, p]));
const matches = (p: Card, term: string) => {
  const en = english.get(p.id);
  return [p.name, p.category, p.intro, en?.name, en?.category, en?.intro].some((v) => !!v && includes(v, term));
};

/** Answers the same paths the Laravel API did, from the local snapshot. */
export function handle(path: string, locale: Locale): Result {
  const s = STORE[locale] ?? STORE.en;
  const url = new URL(path, "http://local");
  const q = url.searchParams;
  const route = url.pathname.replace(/^\/api/, "");

  if (route === "/home") return ok(s.home);
  if (route === "/categories") return ok(s.categories);
  if (route === "/contact") return ok(s.contact);
  if (route === "/countries") return ok(s.countries);
  if (route === "/catalogues") return ok(s.catalogues);

  if (route === "/products") {
    const category = q.get("category");
    const term = (q.get("q") ?? "").trim().toLowerCase();
    const per = Math.min(48, Math.max(1, Number(q.get("per_page")) || 24));
    const page = Math.max(1, Number(q.get("page")) || 1);
    let allowed: Set<string> | null = null;
    if (category) {
      const top = s.categories.data.find((c) => c.slug === category);
      allowed = new Set([category, ...(top ? top.children.map((k) => k.slug) : [])]);
    }
    const list = s.products.filter(
      (p) => (!allowed || allowed.has(p.category_slug)) && (!term || matches(p, term)),
    );
    return ok({ data: list.slice((page - 1) * per, page * per), meta: { total: list.length, page, last_page: Math.max(1, Math.ceil(list.length / per)) } });
  }

  const product = route.match(/^\/products\/(.+)$/);
  if (product) return s.detail[product[1]] ? ok(s.detail[product[1]]) : missing;

  const post = route.match(/^\/posts\/(.+)$/);
  if (post) return s.posts[post[1]] ? ok(s.posts[post[1]]) : missing;

  if (route === "/selection") {
    const ids = (q.get("ids") ?? "").split(",").map(Number).filter(Boolean).slice(0, 30);
    const rows = ids
      .map((id) => s.products.find((p) => p.id === id))
      .filter((p): p is Card => !!p)
      .map<Sel>((p) => ({ id: p.id, name: p.name, intro: p.intro, category: p.category, url: `/product/${p.slug}`, photo: p.images[0], images: p.images }));
    return ok(rows);
  }

  if (route === "/suggest") {
    const term = (q.get("q") ?? "").trim().toLowerCase();
    if (term.length < 2) return ok([]);
    const rows = s.products
      .filter((p) => matches(p, term))
      .slice(0, 8)
      .map((p) => ({ name: p.name, slug: p.slug, category: p.category, photo: p.images[0] }));
    return ok(rows);
  }

  return missing;
}

/** Catalogue cards for the given product codes, in the order given. Unknown codes are skipped. */
export function cardsByCode(codes: string[], locale: Locale): Card[] {
  const s = STORE[locale] ?? STORE.en;
  return codes.map((c) => s.products.find((p) => String(p.code) === c)).filter((p): p is Card => !!p);
}
