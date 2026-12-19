"use client";

import AOS from "aos";
import "aos/dist/aos.css";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/** [selector, AOS animation]. Elements are tagged here so every page animates without touching each component. */
const RULES: [string, string][] = [
  [".a-head, .page > h1, .info h1.kinetic, .cat-head, .company h1, .pv-info .h1", "fade-up"],
  [".a-range, .a-depth, .a-stats, .nextaction, .crumbs + .chips, .chips.sub", "fade-up"],
  [".a-cols > li, .a-stat, .grid > .card, .gallery > a, .foot-cols > nav, .a-feature-copy", "fade-up"],
  [".pv-gallery, .process-visual, .company > div:first-child, .contact-card", "fade-right"],
  [".a-feature-img, .pv-info, .stages, .company-image, .inquiry", "fade-left"],
  [".foot-signup, .foot-stores, .foot-legal, .resource-story > div, .press-card, .journal .prose, .block, .pager", "fade-up"],
];

function tag(skipVisible: boolean) {
  for (const [selector, animation] of RULES) {
    document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
      // .reveal elements already animate themselves (Reveal.tsx); a second animation on top would jitter.
      if (el.hasAttribute("data-aos") || el.classList.contains("reveal") || el.closest("dialog, .site-header, .a-hero, .loom")) return;
      // On first load, what is already on screen stays put so it does not blink.
      if (skipVisible && el.getBoundingClientRect().top < window.innerHeight * 0.85) return;
      const index = Array.prototype.indexOf.call(el.parentElement?.children ?? [], el);
      el.setAttribute("data-aos", animation);
      el.setAttribute("data-aos-delay", String((index % 4) * 90));
    });
  }
}

/** Site-wide scroll animations (AOS): content eases up / in as it enters the viewport, once. */
export function AosInit() {
  const path = usePathname();
  const done = useRef<string | null>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (done.current === path) return; // dev strict mode runs effects twice
    const first = done.current === null;
    done.current = path;
    tag(first);
    if (first) AOS.init({ duration: 950, easing: "ease-out-quart", once: true, offset: 48, delay: 0 });
    else AOS.refreshHard();
  }, [path]);
  return null;
}
