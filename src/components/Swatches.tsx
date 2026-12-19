"use client";

import { t } from "@/lib/i18n";
import type { Colour } from "@/lib/types";
import { useUI } from "./ui";

export function Swatches({ colours }: { colours: Colour[] }) {
  const { locale, toast } = useUI();
  return (
    <ul className="swatches">
      {colours.map((c) => (
        <li key={c.hex} className="reveal">
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(c.hex);
                toast(`${t(locale, "copied")} ${c.hex}`);
              } catch {
                toast(c.hex);
              }
            }}
          >
            <span className="chip" style={{ background: c.hex }} />
            <strong>{c.name}</strong>
            <small>{c.hex} · {t(locale, "copyHex")}</small>
          </button>
        </li>
      ))}
    </ul>
  );
}
