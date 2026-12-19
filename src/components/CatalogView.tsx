import Link from "next/link";
import { api } from "@/lib/api";
import { hrefFor, t, type Locale } from "@/lib/i18n";
import type { Card, Cat } from "@/lib/types";
import { ProductCard } from "./ProductCard";
import { Search } from "./Icons";

type List = { data: Card[]; meta: { total: number; page: number; last_page: number } };

export function Crumbs({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      {items.map((c, i) => (
        <span key={i}>
          {c.href ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
        </span>
      ))}
    </nav>
  );
}

/** Shared by /products, /category/{cat} and /category/{cat}/{sub}. Filters and paging are plain links, so it works without JS. */
export async function CatalogView({
  locale,
  basePath,
  category,
  q,
  page,
  title,
  crumbs,
}: {
  locale: Locale;
  basePath: string;
  category?: string;
  q?: string;
  page: number;
  title: string;
  crumbs: { href?: string; label: string }[];
}) {
  const qs = new URLSearchParams({ per_page: "24", page: String(page) });
  if (category) qs.set("category", category);
  if (q) qs.set("q", q);
  const [list, cats] = await Promise.all([api<List>(`/products?${qs}`, locale), api<{ data: Cat[] }>("/categories", locale)]);

  const link = (p: number) => {
    const s = new URLSearchParams();
    if (q) s.set("q", q);
    if (p > 1) s.set("page", String(p));
    const str = s.toString();
    return `${hrefFor(locale, basePath)}${str ? `?${str}` : ""}`;
  };

  const total = cats.data.reduce((n, c) => n + c.count, 0);
  const current = cats.data.find((c) => c.slug === category || c.children.some((k) => k.slug === category));

  return (
    <div className="wrap section cat-page">
      <div className="cat-hero">
      <Crumbs items={crumbs} />
      <div className="cat-head">
        <h1 className="h1">{title}<sup>{list.meta.total}</sup></h1>
        <form className="filter" action={hrefFor(locale, basePath)} role="search">
          <input name="q" type="search" defaultValue={q} placeholder={t(locale, "searchPlaceholder")} aria-label={t(locale, "search")} />
          <button aria-label={t(locale, "search")}><Search /></button>
        </form>
      </div>

      <div className="chips">
        <Link href={hrefFor(locale, "/products")} className={!category ? "on" : ""}>{t(locale, "allProducts").replace(/ products$/i, "")} <small>{total}</small></Link>
        {cats.data.map((c) => (
          <Link key={c.slug} href={hrefFor(locale, `/category/${c.slug}`)} className={current?.slug === c.slug ? "on" : ""}>
            {c.name} <small>{c.count}</small>
          </Link>
        ))}
      </div>
      {current && current.children.length > 0 && (
        <div className="chips sub">
          {current.children.map((k) => (
            <Link key={k.slug} href={hrefFor(locale, `/category/${current.slug}/${k.slug}`)} className={k.slug === category ? "on" : ""}>
              {k.name} <small>{k.count}</small>
            </Link>
          ))}
        </div>
      )}
      </div>

      {list.data.length === 0 ? (
        <p className="muted pad">{t(locale, "noResults")}</p>
      ) : (
        <div className="grid">
          {list.data.map((p, i) => (
            <ProductCard key={p.id} p={p} priority={i < 4} />
          ))}
        </div>
      )}

      {list.meta.last_page > 1 && (
        <nav className="pager" aria-label="Pagination">
          {page > 1 && <Link className="btn ghost sm" href={link(page - 1)}>← {t(locale, "prev")}</Link>}
          <span>{t(locale, "page")} {page} / {list.meta.last_page}</span>
          {page < list.meta.last_page && <Link className="btn ghost sm" href={link(page + 1)}>{t(locale, "next")} →</Link>}
        </nav>
      )}
    </div>
  );
}
