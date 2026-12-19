"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Adds .in to every .reveal element once ~24% of it is visible (one-shot). */
export function RevealObserver() {
  const path = usePathname();
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>(".reveal:not(.in)");
    if (!("IntersectionObserver" in window)) {
      els.forEach((e) => e.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("in");
            io.unobserve(en.target);
          }
        }),
      { threshold: 0.24 },
    );
    els.forEach((e, i) => {
      e.style.setProperty("--d", `${(i % 4) * 60}ms`);
      io.observe(e);
    });
    // Elements added later (client navigation, pagination) are picked up too.
    const mo = new MutationObserver(() => {
      document.querySelectorAll<HTMLElement>(".reveal:not(.in)").forEach((e) => io.observe(e));
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [path]);
  return null;
}
