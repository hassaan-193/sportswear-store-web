"use client";

import Lenis from "lenis";
import { useEffect } from "react";

/** Site-wide inertial scrolling. Skipped for reduced-motion users; dialogs and inner scroll areas opt out with data-lenis-prevent. */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true, anchors: { offset: -96 }, lerp: 0.085, wheelMultiplier: 0.95 });
    // While a dialog is open the page underneath stays still, so wheel and touch never drag it along.
    const sync = () => (document.querySelector("dialog[open]") ? lenis.stop() : lenis.start());
    const mo = new MutationObserver(sync);
    mo.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["open"] });
    return () => {
      mo.disconnect();
      lenis.destroy();
    };
  }, []);
  return null;
}
