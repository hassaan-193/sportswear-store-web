"use client";

import { useCallback, useEffect, useState } from "react";
import { t } from "@/lib/i18n";
import { clearQuote, useQuote } from "@/lib/store";
import { Photo } from "./Photo";
import { useSelection, useUI } from "./ui";

type Errors = Record<string, string[]>;
const MAX_LOGO = 4 * 1024 * 1024; // Vercel functions take at most 4.5 MB per request

export function InquiryForm({ prefill = "" }: { prefill?: string }) {
  const { locale, toast } = useUI();
  const items = useQuote();
  const rows = useSelection(items.map((i) => i.id), locale);
  const [token, setToken] = useState<string | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const renew = useCallback(async () => {
    try {
      const r = await fetch("/api/captcha/new");
      setToken(((await r.json()) as { token: string }).token);
    } catch {
      setToken(null);
    }
  }, []);

  useEffect(() => {
    let live = true;
    fetch("/api/captcha/new")
      .then((r) => r.json() as Promise<{ token: string }>)
      .then((d) => live && setToken(d.token))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  const listen = () => {
    if (token) void new Audio(`/api/captcha/audio?token=${token}`).play();
  };

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const logo = fd.get("logo");
    const local: Errors = {};
    if (logo instanceof File && logo.size > 0) {
      if (logo.size > MAX_LOGO) local.logo = ["Max 4 MB."];
      else if (!/\.(png|jpe?g|pdf)$/i.test(logo.name)) local.logo = ["PNG, JPG or PDF only."];
    } else fd.delete("logo");
    if (Object.keys(local).length) return setErrors(local);

    fd.set("consent", form.consent.checked ? "1" : "");
    fd.set("captcha_token", token ?? "");
    fd.set("items", JSON.stringify(items));
    fd.set("locale", locale);

    setBusy(true);
    setErrors({});
    try {
      const res = await fetch("/api/inquiries", { method: "POST", body: fd, headers: { Accept: "application/json" } });
      if (res.status === 201) {
        setDone(true);
        clearQuote();
        form.reset();
        toast(t(locale, "sent"));
      } else {
        const body = (await res.json().catch(() => ({}))) as { errors?: Errors };
        setErrors(body.errors ?? { form: [t(locale, "sendFailed")] });
        void renew();
      }
    } catch {
      setErrors({ form: [t(locale, "sendFailed")] });
    } finally {
      setBusy(false);
    }
  }

  const err = (k: string) => errors[k]?.[0] && <p className="err" role="alert">{errors[k][0]}</p>;

  if (done) {
    return (
      <div className="form-ok" role="status">
        <h2>{t(locale, "sent")}</h2>
      </div>
    );
  }

  return (
    <form id="inquiry" className="inquiry" onSubmit={submit} noValidate>
      <h2>{t(locale, "inquiryTitle")}</h2>

      {items.length > 0 && (
        <div className="quote-box">
          <h3>{t(locale, "quoteItems")}</h3>
          <ul className="sel-list compact">
            {items.map((it) => {
              const r = rows.find((x) => x.id === it.id);
              return (
                <li key={`${it.id}|${it.size ?? ""}|${it.colour ?? ""}`}>
                  <div className="sel-thumb"><Photo src={r?.photo} alt={r?.name ?? ""} sizes="56px" /></div>
                  <div className="sel-info"><strong>{r?.name ?? "…"}</strong>{it.size || it.colour ? <span className="muted">{[it.size, it.colour].filter(Boolean).join(" · ")}</span> : null}</div>
                  <span className="qty-pill">× {it.qty}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="two">
        <label>{t(locale, "name")}<input name="name" required autoComplete="name" />{err("name")}</label>
        <label>{t(locale, "company")}<input name="company" autoComplete="organization" />{err("company")}</label>
        <label>{t(locale, "email")}<input name="email" type="email" required autoComplete="email" />{err("email")}</label>
        <label>{t(locale, "phone")}<input name="phone" type="tel" autoComplete="tel" />{err("phone")}</label>
        <label>{t(locale, "quantity")}<input name="qty" inputMode="numeric" pattern="[0-9]*" />{err("qty")}</label>
        <label>{t(locale, "logo")}<input name="logo" type="file" accept=".png,.jpg,.jpeg,.pdf" />{err("logo")}</label>
      </div>
      <label>{t(locale, "designDetails")}<textarea name="details" rows={5} defaultValue={prefill} />{err("details")}</label>

      <div className="captcha">
        <label>
          {t(locale, "humanCheck")}
          <input name="captcha" inputMode="numeric" maxLength={5} pattern="[0-9]{5}" autoComplete="off" required />
          {err("captcha")}
        </label>
        <div className="captcha-img">
          {/* a live SVG from the API, not an optimizable photo */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {token && <img src={`/api/captcha/image?token=${token}`} alt="" width={180} height={56} />}
          <button type="button" className="btn ghost sm" onClick={listen}>{t(locale, "listen")}</button>
          <button type="button" className="btn ghost sm" onClick={renew}>{t(locale, "renew")}</button>
        </div>
      </div>

      <label className="check">
        <input name="consent" type="checkbox" /> <span>{t(locale, "consent")}</span>
      </label>
      {err("consent")}
      {err("form")}
      <button className="btn" disabled={busy}>{busy ? t(locale, "sending") : t(locale, "send")}</button>
    </form>
  );
}
