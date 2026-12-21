"use client";

import { useUI } from "./ui";
import { t } from "@/lib/i18n";
import { addToQuote, toggleSaved, type Variant } from "@/lib/store";

/** Quote / favorite actions that also raise the toast, shared by cards, quick view and the product page. */
export function useActions() {
  const { locale, toast } = useUI();
  return {
    quote(id: number, qty = 1, variant?: Variant) {
      const r = addToQuote(id, qty, variant);
      toast(t(locale, r === "full" ? "quoteFull" : r === "added" ? "addedQuote" : "updatedQuote"));
    },
    save(id: number) {
      const r = toggleSaved(id);
      toast(t(locale, r === null ? "quoteFull" : r ? "savedOn" : "savedOff"));
      return r;
    },
    async share(url: string, title: string) {
      const full = new URL(url, window.location.origin).toString();
      try {
        if (navigator.share) await navigator.share({ title, url: full });
        else {
          await navigator.clipboard.writeText(full);
          toast(t(locale, "linkCopied"));
        }
      } catch {
        /* user cancelled the share sheet */
      }
    },
  };
}
