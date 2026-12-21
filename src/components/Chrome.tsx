"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { LOCALES, hrefFor, t, type Locale } from "@/lib/i18n";
import { useQuote, useSaved } from "@/lib/store";
import type { Cat, Contact } from "@/lib/types";
import { useUI } from "./ui";
import { Piece } from "./Piece";
import { FootMark } from "./FootMark";
import { Arrow, ArrowUpRight, Caret, Chat, Globe, Grid, Heart, Home as HomeIcon, List, Menu, Moon, Search, Sun, Wa, Close, Doc, Ruler, TypeIcon, Cube, Palette, Lines } from "./Icons";

type Mode = "light" | "dark" | "system";
const THEME_KEY = "sw.appearance";

function applyTheme(mode: Mode) {
  const dark = mode === "dark" || (mode === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#0a0d12" : "#f4f6fa");
}

function ThemeMenu({ locale }: { locale: Locale }) {
  const [mode, setMode] = useState<Mode>("system");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => (localStorage.getItem(THEME_KEY) ?? "system") === "system" && applyTheme("system");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const pick = (m: Mode) => {
    setMode(m);
    localStorage.setItem(THEME_KEY, m);
    applyTheme(m);
    setOpen(false);
  };

  return (
    <div className="menu-wrap">
      <button
        className="icon-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t(locale, "theme")}
        onClick={() => {
          // Read the saved mode when the menu opens, so nothing needs to run on mount.
          setMode((localStorage.getItem(THEME_KEY) as Mode | null) ?? "system");
          setOpen((o) => !o);
        }}
      >
        <span className="i-sun"><Sun /></span>
        <span className="i-moon"><Moon /></span>
      </button>
      {open && (
        <div className="pop-menu" role="menu">
          {(["light", "dark", "system"] as Mode[]).map((m) => (
            <button key={m} role="menuitemradio" aria-checked={mode === m} className={mode === m ? "on" : ""} onClick={() => pick(m)}>
              {t(locale, m)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function LanguageMenu({ locale }: { locale: Locale }) {
  const path = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const rest = path.replace(/^\/(en|de)(?=\/|$)/, "");
  return (
    <div className="menu-wrap">
      <button className="icon-btn" aria-haspopup="menu" aria-expanded={open} aria-label={t(locale, "language")} onClick={() => setOpen((o) => !o)}>
        <Globe />
        <span className="lang-code">{locale.toUpperCase()}</span>
      </button>
      {open && (
        <div className="pop-menu" role="menu">
          {LOCALES.map((l) => (
            <Link key={l} role="menuitem" className={l === locale ? "on" : ""} href={`/${l}${rest}`} onClick={() => setOpen(false)}>
              {l === "en" ? "English" : "Deutsch"}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function CatalogueMenu({ cats, locale }: { cats: Cat[]; locale: Locale }) {
  const path = usePathname() || "";
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const total = cats.reduce((n, c) => n + c.count, 0);
  const cur = cats[active] ?? cats[0];

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const show = () => {
    clearTimeout(timer.current);
    setOpen(true);
  };
  const hide = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(false), 140);
  };
  if (!cur) return null;

  return (
    <div className={`nav-item mega ${open ? "open" : ""}`} onMouseEnter={show} onMouseLeave={hide} onFocus={show} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && hide()}>
      <Link href={hrefFor(locale, "/products")} className={open ? "on" : ""} aria-expanded={open} aria-haspopup="true">
        {t(locale, "catalogue")} <Caret />
      </Link>
      <div className="mega-panel" aria-hidden={!open} data-lenis-prevent>
        <div className="mega-tops">
          <Link href={hrefFor(locale, "/products")} className="mega-all">
            <Grid /> <span>{t(locale, "viewAll")}</span> <small>{total}</small>
          </Link>
          {cats.map((c, k) => (
            <Link key={c.slug} href={hrefFor(locale, `/category/${c.slug}`)} className={k === active ? "on" : ""} onMouseEnter={() => setActive(k)} onFocus={() => setActive(k)}>
              <span className="mega-thumb"><Piece slug={c.slug} alt="" /></span>
              <span className="mega-name">{c.name}</span>
              <small>{c.count}</small>
              <Caret />
            </Link>
          ))}
        </div>
        <div className="mega-subs" key={cur.slug}>
          <Link href={hrefFor(locale, `/category/${cur.slug}`)} className="mega-title">
            {cur.name} <ArrowUpRight />
          </Link>
          <ul>
            {cur.children.map((k, n) => (
              <li key={k.slug} style={{ ["--i" as string]: n }}>
                <Link href={hrefFor(locale, `/category/${cur.slug}/${k.slug}`)}>
                  <em className="mega-idx">{String(n + 1).padStart(2, "0")}</em>
                  <span>{k.name}</span> <small>{k.count}</small>
                  <ArrowUpRight />
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="mega-card">
          <div className="mega-art" key={cur.slug}><Piece slug={cur.slug} alt={cur.name} /></div>
          <Link href={hrefFor(locale, `/category/${cur.slug}`)} className="mega-view">
            {t(locale, "viewAll")} <Arrow />
          </Link>
        </div>
      </div>
    </div>
  );
}

export type MenuLink = { url: string; label: string; new_tab: boolean };

/** A link added in the admin menus. External addresses open as plain links; paths get the language prefix. */
function MenuLinkItem({ m, locale, onClick }: { m: MenuLink; locale: Locale; onClick?: () => void }) {
  const ext = /^https?:\/\//.test(m.url);
  const tab = m.new_tab ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return ext ? (
    <a href={m.url} {...tab} onClick={onClick}>{m.label}</a>
  ) : (
    <Link href={hrefFor(locale, m.url.replace(/^\/(en|de)(?=\/|$)/, ""))} {...tab} onClick={onClick}>{m.label}</Link>
  );
}

export function Header({ brand, cats, menu = [] }: { brand: string; cats: Cat[]; menu?: MenuLink[] }) {
  const { locale, panel, setPanel } = useUI();
  const path = usePathname() || "";
  const saved = useSaved().length;
  const quote = useQuote().length;
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const on = () => setStuck(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const resources: [string, string][] = [
    ["/samples", t(locale, "samples")],
    ["/size-charts", t(locale, "sizeCharts")],
    ["/graphics-fonts", t(locale, "graphics")],
    ["/pantone", t(locale, "pantone")],
    ["/catalogue", "PDF " + t(locale, "catalogue")],
    ["/blog-standard", t(locale, "blog")],
    ["/locations", t(locale, "locations")],
  ];
  const resNav: [string, string, () => ReactNode][] = [
    ["/products", t(locale, "catalogue"), Grid],
    ["/catalogue", "PDF " + t(locale, "catalogue"), Doc],
    ["/size-charts", t(locale, "sizeCharts"), Ruler],
    ["/graphics-fonts", t(locale, "graphics"), TypeIcon],
    ["/samples", t(locale, "samples"), Cube],
    ["/pantone", "Pantone", Palette],
    ["/blog-standard", t(locale, "blog"), Lines],
  ];
  const menuLinks: [string, string][] = [
    ["", t(locale, "home")],
    ["/products", t(locale, "catalogue")],
    ["/manufacturing", t(locale, "manufacturing")],
    ["/about-us", t(locale, "about")],
    ...resources,
    ["/contact-us", t(locale, "contact")],
  ];
  const isHome = path === `/${locale}`;
  const onCatalogue = path.startsWith(`/${locale}/products`) || path.startsWith(`/${locale}/category`);

  return (
    <>
      <header className={`site-header ${stuck ? "stuck" : ""}`}>
        <a className="skip" href="#main">{t(locale, "skip")}</a>
        <div className="header-row">
          <Link href={hrefFor(locale)} className="logo" aria-label={brand}>
            <span>{brand}</span>
          </Link>

          <nav className="nav" aria-label="Main">
            <CatalogueMenu cats={cats} locale={locale} />
            <Link href={hrefFor(locale, "/manufacturing")}>{t(locale, "manufacturing")}</Link>
            <Link href={hrefFor(locale, "/about-us")}>{t(locale, "about")}</Link>
            {menu.map((m) => (
              <MenuLinkItem key={m.url + m.label} m={m} locale={locale} />
            ))}
            <div className="nav-item res-item">
              <Link href={hrefFor(locale, "/samples")}>{t(locale, "resourcesNav")} <Caret /></Link>
              <div className="nav-menu">
                <div className="res-panel">
                  <Link href={hrefFor(locale, "/manufacturing")} className="res-feature">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/img/home/macro.webp" alt="" width={228} height={312} loading="lazy" />
                    <span>{t(locale, "manufacturing")}</span>
                    <ArrowUpRight />
                  </Link>
                  <div className="res-links">
                    {resNav.map(([p, label, Icon]) => (
                      <Link key={p} href={hrefFor(locale, p)} aria-current={path === `/${locale}${p}` || path.startsWith(`/${locale}${p}/`) ? "page" : undefined}>
                        <Icon /> <span>{label}</span> <ArrowUpRight />
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </nav>

          <div className="tools">
            <button className="icon-btn badge-wrap hide-sm" onClick={() => setPanel("saved")} aria-label={t(locale, "favorites")}>
              <Heart />
              {saved > 0 && <b className="badge">{saved}</b>}
            </button>
            <button className="count-btn hide-sm" onClick={() => setPanel("quote")} aria-label={t(locale, "quote")}>
              <span>{quote}</span>
            </button>
            <button className="icon-btn" onClick={() => setPanel("search")} aria-label={t(locale, "search")}>
              <Search />
            </button>
            <span className="hide-sm"><ThemeMenu locale={locale} /></span>
            <span className="hide-sm"><LanguageMenu locale={locale} /></span>
            <Link className="free-btn hide-sm" href={hrefFor(locale, "/contact-us#inquiry")}>
              <span>{t(locale, "freeDesign")}</span> <ArrowUpRight />
            </Link>
            <button className="icon-btn only-sm" onClick={() => setPanel("menu")} aria-label={t(locale, "menu")}>
              <Menu />
            </button>
          </div>
        </div>

        {panel === "menu" && (
          <div className="drawer" data-lenis-prevent role="dialog" aria-label={t(locale, "menu")}>
            <button className="icon-btn close" onClick={() => setPanel(null)} aria-label={t(locale, "close")}>
              <Close />
            </button>
            <div className="drawer-tools">
              <ThemeMenu locale={locale} />
              <LanguageMenu locale={locale} />
              <Link className="free-btn" href={hrefFor(locale, "/contact-us#inquiry")} onClick={() => setPanel(null)}>
                <span>{t(locale, "freeDesign")}</span> <ArrowUpRight />
              </Link>
            </div>
            {menuLinks.map(([p, label]) => (
              <Fragment key={p || "home"}>
                <Link href={hrefFor(locale, p)} onClick={() => setPanel(null)}>{label}</Link>
                {p === "/products" && (
                  <div className="drawer-cats">
                    {cats.map((c) => (
                      <Link key={c.slug} href={hrefFor(locale, `/category/${c.slug}`)} onClick={() => setPanel(null)}>
                        {c.name} <small>{c.count}</small>
                      </Link>
                    ))}
                  </div>
                )}
              </Fragment>
            ))}
            {menu.map((m) => (
              <MenuLinkItem key={m.url + m.label} m={m} locale={locale} onClick={() => setPanel(null)} />
            ))}
          </div>
        )}
      </header>

      <nav className="bottom-bar" aria-label="Quick">
        <Link href={hrefFor(locale)} className={isHome ? "on" : ""}>
          <HomeIcon /> {t(locale, "home")}
        </Link>
        <Link href={hrefFor(locale, "/products")} className={onCatalogue ? "on" : ""}>
          <Grid /> {t(locale, "catalogue")}
        </Link>
        <button onClick={() => setPanel("saved")} className={panel === "saved" ? "on" : ""}>
          <Heart /> {t(locale, "favorites")}
          {saved > 0 && <b className="badge">{saved}</b>}
        </button>
        <button onClick={() => setPanel("quote")} className={panel === "quote" ? "on" : ""}>
          <List /> {t(locale, "quote")}
          {quote > 0 && <b className="badge">{quote}</b>}
        </button>
        <button onClick={() => setPanel(panel === "menu" ? null : "menu")} className={panel === "menu" ? "on" : ""}>
          <Menu /> {t(locale, "menu")}
        </button>
      </nav>
    </>
  );
}

export function Floating({ contact }: { contact: Contact }) {
  const { locale } = useUI();
  const digits = contact.whatsapp.replace(/\D/g, "");
  return (
    <div className="floating">
      <a className="fab wa" href={`https://wa.me/${digits}`} target="_blank" rel="noopener noreferrer">
        <Wa /> <span>{t(locale, "whatsapp")}</span>
      </a>
      <Link className="fab chat" href={hrefFor(locale, "/contact-us#inquiry")}>
        <Chat /> <span>{t(locale, "liveChat")}</span>
      </Link>
    </div>
  );
}

export function Toast() {
  const { message } = useUI();
  return (
    <div className={`toast ${message ? "show" : ""}`} role="status" aria-live="polite">
      {message}
    </div>
  );
}

const DOCS = [
  { key: "docSedex", href: "/documents/sedex.html", logo: "/img/credentials/sedex.png" },
  { key: "docVerification", href: "/documents/supplier-verification.html", logo: "/img/credentials/supplier-vetting.png" },
  { key: "docGpsr", href: "/documents/gpsr.html", logo: "/img/credentials/gpsr.png" },
] as const;

export type FooterExtra = { menu?: MenuLink[]; links: { href: string; label: string }[]; social: { label: string; url: string }[]; note: string; hours: string };

export function Footer({ brand, contact, cats, extra }: { brand: string; contact: Contact; cats: Cat[]; extra?: FooterExtra }) {
  const { locale } = useUI();
  const path = usePathname() || "/";
  const rest = path.replace(/^\/(en|de)(?=\/|$)/, "");
  const resources: [string, string][] = [
    ["/manufacturing", t(locale, "manufacturing")],
    ["/catalogue", t(locale, "catalogue")],
    ["/size-charts", t(locale, "sizeCharts")],
    ["/graphics-fonts", t(locale, "graphics")],
    ["/samples", t(locale, "samples")],
    ["/pantone", t(locale, "pantone")],
  ];
  const company: [string, string][] = [
    ["/about-us", t(locale, "about")],
    ["/contact-us", t(locale, "contact")],
    ["/locations", t(locale, "locations")],
    ["/blog-standard", t(locale, "blog")],
    ...(extra?.links.map((l): [string, string] => [l.href, l.label]) ?? []),
  ];
  const wa = `https://wa.me/${contact.whatsapp.replace(/\D/g, "")}`;
  return (
    <footer className="site-footer">
      <div className="foot-top">
        <div className="foot-signup">
          <div>
            <h2>{t(locale, "freeDesign")}</h2>
            <p>{t(locale, "freeDesignText")}</p>
            <Link className="pill-lg solid" href={hrefFor(locale, "/contact-us#inquiry")}>{t(locale, "contact")}</Link>
          </div>
          <div className="blue">
            <h2>{t(locale, "supplierDocs").replace(/\.$/, "")}</h2>
            <ul className="foot-docs">
              {DOCS.map((d) => (
                <li key={d.key}>
                  <a href={d.href} target="_blank" rel="noopener">{t(locale, d.key)} <ArrowUpRight /></a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="foot-stores">
          <div>
            <h2>{t(locale, "locations")}</h2>
            <ul>
              <li><Link className="pill dot" href={hrefFor(locale, "/locations")}>{contact.address}</Link></li>
              <li><a className="pill" href={`mailto:${contact.email}`}>{contact.email}</a></li>
              <li><a className="pill" href={wa} target="_blank" rel="noopener">WhatsApp</a></li>
              {extra?.social.map((s) => (
                <li key={s.label}><a className="pill" href={s.url} target="_blank" rel="noopener">{s.label}</a></li>
              ))}
            </ul>
          </div>
          <div className="foot-photo" aria-hidden="true" style={{ backgroundImage: "url(/img/home/workshop1.webp)" }} />
        </div>
      </div>
      <div className="foot-main">
        <div className="foot-cols">
          <nav className="reveal" style={{ ["--d" as string]: "0ms" }} aria-label={t(locale, "catalogue")}>
            <h3>{t(locale, "catalogue")}</h3>
            <ul>
              {cats.map((c) => (
                <li key={c.slug}><Link href={hrefFor(locale, `/category/${c.slug}`)}>{c.name}</Link></li>
              ))}
            </ul>
          </nav>
          <nav className="reveal" style={{ ["--d" as string]: "80ms" }} aria-label={t(locale, "resources").replace(".", "")}>
            <h3>{t(locale, "resources").replace(".", "")}</h3>
            <ul>
              {resources.map(([p, label]) => (
                <li key={p}><Link href={hrefFor(locale, p)}>{label}</Link></li>
              ))}
            </ul>
          </nav>
          <nav className="reveal" style={{ ["--d" as string]: "160ms" }} aria-label={brand}>
            <h3>{brand}</h3>
            <ul>
              {company.map(([p, label]) => (
                <li key={p}><Link href={hrefFor(locale, p)}>{label}</Link></li>
              ))}
              {(extra?.menu ?? []).map((m) => (
                <li key={m.url + m.label}><MenuLinkItem m={m} locale={locale} /></li>
              ))}
            </ul>
          </nav>
          <nav className="reveal" style={{ ["--d" as string]: "240ms" }} aria-label={t(locale, "language")}>
            <h3>{t(locale, "language")}</h3>
            <ul>
              {LOCALES.map((l) => (
                <li key={l}>
                  <Link href={`/${l}${rest}`} className={l === locale ? "on" : ""} hrefLang={l} aria-current={l === locale ? "true" : undefined}>
                    {l === "en" ? "English" : "Deutsch"}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="foot-legal">
          <p>{contact.phones.join(" · ")}{extra?.hours ? ` · ${extra.hours}` : ""}</p>
          <a href="#top" className="to-top" aria-label="Back to top">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
          </a>
          <p>© {new Date().getFullYear()} {brand}. {t(locale, "rights")}{extra?.note ? ` ${extra.note}` : ""}</p>
        </div>
      </div>
      <FootMark brand={brand} />
    </footer>
  );
}
