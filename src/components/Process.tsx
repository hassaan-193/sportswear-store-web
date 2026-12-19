"use client";

import { useRef, useState } from "react";
import { t } from "@/lib/i18n";
import { Arrow, ArrowLeft, ArrowUpRight } from "./Icons";
import { useUI } from "./ui";

const pad = (n: number) => String(n).padStart(2, "0");

/** 15-step production viewer. The photos are two sprite sheets (steps 1-8 and 9-15); the list scrolls to the active step. */
export function Process({ steps }: { steps: { key: string; label: string }[] }) {
  const { locale } = useUI();
  const [i, setI] = useState(0);
  const photo = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const n = steps.length;

  const select = (v: number, scroll = false) => {
    const k = (v + n) % n;
    setI(k);
    photo.current?.animate([{ clipPath: "inset(0% 0 0 32%)", opacity: 0.5 }, { clipPath: "inset(0)", opacity: 1 }], { duration: 450, easing: "cubic-bezier(.2,.7,.2,1)" });
    const box = list.current;
    const el = box?.children[k] as HTMLElement | undefined;
    if (scroll && box && el) box.scrollTo({ top: el.offsetTop - box.offsetTop - box.clientHeight * 0.4, behavior: "smooth" });
  };

  const sheet = i < 8 ? "workshop1" : "workshop2";
  return (
    <section id="process" className="process">
      <div className="process-visual">
        <div
          ref={photo}
          className="phase-photo"
          role="img"
          aria-label={steps[i].label}
          style={{ ["--sheet" as string]: `url(/img/home/${sheet}.webp)`, ["--left" as string]: `${(i % 2) * 100}%`, ["--top" as string]: `${(Math.floor((i % 8) / 2) * 100) / 3}%` }}
        />
        <div className="phasebar" dir="ltr">
          <button type="button" className="round" aria-label={t(locale, "prevStep")} onClick={() => select(i - 1, true)}><ArrowLeft /></button>
          <div className="meter"><span style={{ width: `${((i + 1) / n) * 100}%` }} /></div>
          <b>{pad(i + 1)} / {n}</b>
          <button type="button" className="round" aria-label={t(locale, "nextStep")} onClick={() => select(i + 1, true)}><Arrow /></button>
        </div>
        <div className="phase-caption">
          <h2 aria-live="polite">{steps[i].label}</h2>
          <a className="textlink" href="/img/home/manufacturing.jpg" target="_blank" rel="noopener">
            {t(locale, "viewAll")} <ArrowUpRight />
          </a>
        </div>
      </div>
      <div className="stages" ref={list} data-lenis-prevent>
        {steps.map((s, k) => (
          <button key={s.key} type="button" className="phase" aria-pressed={k === i} onClick={() => select(k)}>
            <small>{pad(k + 1)}</small> <span>{s.label}</span> <ArrowUpRight />
          </button>
        ))}
      </div>
    </section>
  );
}
