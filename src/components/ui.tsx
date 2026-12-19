"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Locale } from "@/lib/i18n";
import type { Sel } from "@/lib/types";

export type Panel = "quote" | "saved" | "search" | "menu" | null;

type Ctx = {
  locale: Locale;
  quickView: number | null;
  setQuickView: (id: number | null) => void;
  panel: Panel;
  setPanel: (p: Panel) => void;
  toast: (msg: string) => void;
  message: string | null;
};

const UI = createContext<Ctx | null>(null);

export function useUI() {
  const ctx = useContext(UI);
  if (!ctx) throw new Error("useUI must be used inside <UIProvider>");
  return ctx;
}

export function UIProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const [quickView, setQuickView] = useState<number | null>(null);
  const [panel, setPanel] = useState<Panel>(null);
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const toast = useCallback((msg: string) => {
    setMessage(msg);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(null), 2400);
  }, []);

  const value = useMemo(
    () => ({ locale, quickView, setQuickView, panel, setPanel, toast, message }),
    [locale, quickView, panel, toast, message],
  );
  return <UI.Provider value={value}>{children}</UI.Provider>;
}

/** Loads quote / favorites rows from Laravel for the given product ids. */
export function useSelection(ids: number[], locale: Locale): Sel[] {
  const key = ids.join(",");
  const [rows, setRows] = useState<Sel[]>([]);
  useEffect(() => {
    if (!key) return;
    let live = true;
    fetch(`/api/selection?ids=${key}&locale=${locale}`)
      .then((r) => (r.ok ? r.json() : []))
      .then((d: Sel[]) => live && setRows(d))
      .catch(() => live && setRows([]));
    return () => {
      live = false;
    };
  }, [key, locale]);
  return key ? rows : [];
}

/** Native <dialog> gives focus trapping and Esc for free. */
export function Modal({
  open,
  onClose,
  label,
  className = "",
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className={`modal ${className}`}
      data-lenis-prevent
      aria-label={label}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      {open && <div className="modal-body">{children}</div>}
    </dialog>
  );
}
