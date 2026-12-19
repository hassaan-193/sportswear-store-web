"use client";

import { useSyncExternalStore } from "react";

/* Favorites and quote list live in localStorage (30 items max each) and stay in
   sync across tabs through the "storage" event. */

export type QuoteItem = { id: number; qty: number };
export const MAX_ITEMS = 30;
const SAVED = "sw.saved";
const QUOTE = "sw.quote";

const EMPTY_SAVED: number[] = [];
const EMPTY_QUOTE: QuoteItem[] = [];

const parsed = new Map<string, { raw: string | null; value: unknown }>();
const listeners = new Set<() => void>();

function snapshot<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  const raw = window.localStorage.getItem(key);
  const hit = parsed.get(key);
  if (hit && hit.raw === raw) return hit.value as T;
  let value: unknown = fallback;
  try {
    if (raw) value = JSON.parse(raw);
  } catch {
    value = fallback;
  }
  parsed.set(key, { raw, value });
  return value as T;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (!e.key || e.key.startsWith("sw.")) cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

function write(key: string, value: unknown) {
  window.localStorage.setItem(key, JSON.stringify(value));
  listeners.forEach((l) => l());
}

const clampQty = (n: number) => Math.max(1, Math.min(1_000_000, Math.floor(n) || 1));

export const useSaved = () =>
  useSyncExternalStore(subscribe, () => snapshot<number[]>(SAVED, EMPTY_SAVED), () => EMPTY_SAVED);

export const useQuote = () =>
  useSyncExternalStore(subscribe, () => snapshot<QuoteItem[]>(QUOTE, EMPTY_QUOTE), () => EMPTY_QUOTE);

/** Returns true when the item is now saved, false when it was removed, null when the list is full. */
export function toggleSaved(id: number): boolean | null {
  const list = snapshot<number[]>(SAVED, EMPTY_SAVED);
  if (list.includes(id)) {
    write(SAVED, list.filter((x) => x !== id));
    return false;
  }
  if (list.length >= MAX_ITEMS) return null;
  write(SAVED, [...list, id]);
  return true;
}

export function addToQuote(id: number, qty = 1): "added" | "updated" | "full" {
  const list = snapshot<QuoteItem[]>(QUOTE, EMPTY_QUOTE);
  const found = list.find((i) => i.id === id);
  if (found) {
    write(QUOTE, list.map((i) => (i.id === id ? { id, qty: clampQty(i.qty + qty) } : i)));
    return "updated";
  }
  if (list.length >= MAX_ITEMS) return "full";
  write(QUOTE, [...list, { id, qty: clampQty(qty) }]);
  return "added";
}

export function setQty(id: number, qty: number) {
  const list = snapshot<QuoteItem[]>(QUOTE, EMPTY_QUOTE);
  write(QUOTE, list.map((i) => (i.id === id ? { id, qty: clampQty(qty) } : i)));
}

export function removeFromQuote(id: number) {
  write(QUOTE, snapshot<QuoteItem[]>(QUOTE, EMPTY_QUOTE).filter((i) => i.id !== id));
}

export const clearQuote = () => write(QUOTE, []);
export const clearSaved = () => write(SAVED, []);
