"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { hrefFor, t } from "@/lib/i18n";
import { MAX_ITEMS, clearQuote, clearSaved, removeFromQuote, setQty, toggleSaved, useQuote, useSaved } from "@/lib/store";
import { Modal, useSelection, useUI } from "./ui";
import { Photo } from "./Photo";
import { HeartButton } from "./ProductCard";
import { useActions } from "./actions";
import { Close, Minus, Plus, Search as SearchIcon, Share } from "./Icons";

function Stepper({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" aria-label="-" onClick={() => onChange(Math.max(1, value - 1))}>
        <Minus />
      </button>
      <input
        inputMode="numeric"
        aria-label={label}
        value={value}
        onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, "")) || 1)}
      />
      <button type="button" aria-label="+" onClick={() => onChange(Math.min(1_000_000, value + 1))}>
        <Plus />
      </button>
    </div>
  );
}

function QuickView() {
  const { locale, quickView, setQuickView } = useUI();
  return (
    <Modal open={quickView !== null} onClose={() => setQuickView(null)} label={t(locale, "quickView")} className="wide">
      <button className="icon-btn close" onClick={() => setQuickView(null)} aria-label={t(locale, "close")}>
        <Close />
      </button>
      {/* keyed by product so quantity and the shown photo reset for each one */}
      {quickView !== null && <QuickBody key={quickView} id={quickView} />}
    </Modal>
  );
}

function QuickBody({ id }: { id: number }) {
  const { locale, setQuickView } = useUI();
  const row = useSelection([id], locale)[0];
  const [qty, setQtyState] = useState(1);
  const [shown, setShown] = useState(0);
  const act = useActions();

  return (
    <>
      {row && (
        <div className="qv">
          <div className="qv-gallery">
            <div className="qv-main">
              <Photo src={row.images[shown] ?? row.photo} alt={row.name} sizes="(max-width: 900px) 90vw, 480px" label={row.category} />
            </div>
            {row.images.length > 1 && (
              <div className="qv-thumbs">
                {row.images.map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    className={i === shown ? "on" : ""}
                    onMouseEnter={() => setShown(i)}
                    onFocus={() => setShown(i)}
                    onClick={() => setShown(i)}
                    aria-label={`${row.name} ${i + 1}`}
                  >
                    <Photo src={src} alt="" sizes="80px" />
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="qv-info">
            <p className="eyebrow">{row.category}</p>
            <h2>{row.name}</h2>
            <p className="muted">{row.intro}</p>
            <label className="field-label">{t(locale, "qty")}</label>
            <Stepper value={qty} onChange={setQtyState} label={t(locale, "qty")} />
            <div className="row gap">
              <button className="btn" onClick={() => act.quote(row.id, qty)}>
                <Plus /> {t(locale, "addToQuote")}
              </button>
              <HeartButton id={row.id} />
              <button className="icon-btn" aria-label={t(locale, "share")} onClick={() => act.share(hrefFor(locale, row.url), row.name)}>
                <Share />
              </button>
            </div>
            <Link className="link" href={hrefFor(locale, row.url)} onClick={() => setQuickView(null)}>
              {t(locale, "viewDetails")} →
            </Link>
          </div>
        </div>
      )}
    </>
  );
}

function QuoteDialog() {
  const { locale, panel, setPanel } = useUI();
  const items = useQuote();
  const rows = useSelection(items.map((i) => i.id), locale);
  const close = () => setPanel(null);

  return (
    <Modal open={panel === "quote"} onClose={close} label={t(locale, "quote")} className="side">
      <header className="modal-head">
        <h2>
          {t(locale, "quote")} <small>{items.length}/{MAX_ITEMS}</small>
        </h2>
        <button className="icon-btn" onClick={close} aria-label={t(locale, "close")}>
          <Close />
        </button>
      </header>
      {items.length === 0 ? (
        <p className="muted pad">{t(locale, "emptyQuote")}</p>
      ) : (
        <>
          <ul className="sel-list">
            {items.map((it) => {
              const r = rows.find((x) => x.id === it.id);
              return (
                <li key={`${it.id}|${it.size ?? ""}|${it.colour ?? ""}`}>
                  <div className="sel-thumb">
                    <Photo src={r?.photo} alt={r?.name ?? ""} sizes="72px" />
                  </div>
                  <div className="sel-info">
                    <strong>{r?.name ?? "…"}</strong>
                    <span className="muted">{r?.category}</span>
                    {it.size || it.colour ? <span className="muted">{[it.size, it.colour].filter(Boolean).join(" · ")}</span> : null}
                    <Stepper value={it.qty} onChange={(n) => setQty(it.id, n, it)} label={t(locale, "qty")} />
                  </div>
                  <button className="icon-btn" aria-label={t(locale, "remove")} onClick={() => removeFromQuote(it.id, it)}>
                    <Close />
                  </button>
                </li>
              );
            })}
          </ul>
          <footer className="modal-foot">
            <button className="btn ghost" onClick={clearQuote}>
              {t(locale, "clear")}
            </button>
            <Link className="btn" href={hrefFor(locale, "/contact-us#inquiry")} onClick={close}>
              {t(locale, "requestQuote")}
            </Link>
          </footer>
        </>
      )}
    </Modal>
  );
}

function SavedDialog() {
  const { locale, panel, setPanel } = useUI();
  const ids = useSaved();
  const rows = useSelection(ids, locale);
  const act = useActions();
  const close = () => setPanel(null);

  return (
    <Modal open={panel === "saved"} onClose={close} label={t(locale, "favorites")} className="side">
      <header className="modal-head">
        <h2>
          {t(locale, "favorites")} <small>{ids.length}/{MAX_ITEMS}</small>
        </h2>
        <button className="icon-btn" onClick={close} aria-label={t(locale, "close")}>
          <Close />
        </button>
      </header>
      {ids.length === 0 ? (
        <p className="muted pad">{t(locale, "emptySaved")}</p>
      ) : (
        <>
          <ul className="sel-list">
            {ids.map((id) => {
              const r = rows.find((x) => x.id === id);
              return (
                <li key={id}>
                  <div className="sel-thumb">
                    <Photo src={r?.photo} alt={r?.name ?? ""} sizes="72px" />
                  </div>
                  <div className="sel-info">
                    <Link href={hrefFor(locale, r?.url ?? "/products")} onClick={close}>
                      <strong>{r?.name ?? "…"}</strong>
                    </Link>
                    <span className="muted">{r?.category}</span>
                    <button className="btn sm" onClick={() => act.quote(id)}>
                      <Plus /> {t(locale, "addToQuote")}
                    </button>
                  </div>
                  <button className="icon-btn" aria-label={t(locale, "remove")} onClick={() => toggleSaved(id)}>
                    <Close />
                  </button>
                </li>
              );
            })}
          </ul>
          <footer className="modal-foot">
            <button className="btn ghost" onClick={clearSaved}>
              {t(locale, "clear")}
            </button>
          </footer>
        </>
      )}
    </Modal>
  );
}

type Hit = { name: string; slug: string; category: string; photo: string };

function SearchDialog() {
  const { locale, panel, setPanel } = useUI();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const open = panel === "search";
  const close = () => setPanel(null);

  useEffect(() => {
    if (open) setTimeout(() => input.current?.focus(), 30);
  }, [open]);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) return;
    let live = true;
    const id = setTimeout(() => {
      fetch(`/api/suggest?q=${encodeURIComponent(term)}&locale=${locale}`)
        .then((r) => (r.ok ? r.json() : []))
        .then((d: Hit[]) => live && setHits(d))
        .catch(() => live && setHits([]));
    }, 200);
    return () => {
      live = false;
      clearTimeout(id);
    };
  }, [q, locale]);

  return (
    <Modal open={open} onClose={close} label={t(locale, "search")} className="top">
      <form
        className="search-form"
        onSubmit={(e) => {
          e.preventDefault();
          close();
          router.push(hrefFor(locale, `/products?q=${encodeURIComponent(q.trim())}`));
        }}
      >
        <SearchIcon />
        <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t(locale, "searchPlaceholder")} aria-label={t(locale, "search")} />
        <button type="button" className="icon-btn" onClick={close} aria-label={t(locale, "close")}>
          <Close />
        </button>
      </form>
      {q.trim().length >= 2 && hits.length > 0 && (
        <ul className="hits">
          {hits.map((h) => (
            <li key={h.slug}>
              <Link href={hrefFor(locale, `/product/${h.slug}`)} onClick={close}>
                <span className="sel-thumb">
                  <Photo src={h.photo} alt="" sizes="56px" />
                </span>
                <span>
                  <strong>{h.name}</strong>
                  <small className="muted"> {h.category}</small>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}

export function Dialogs() {
  return (
    <>
      <QuickView />
      <QuoteDialog />
      <SavedDialog />
      <SearchDialog />
    </>
  );
}
