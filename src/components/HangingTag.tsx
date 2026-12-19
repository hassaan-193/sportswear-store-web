"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";

// three.js only loads in the browser, after the page has rendered.
const Lanyard = dynamic(() => import("./reactbits/Lanyard/Lanyard"), { ssr: false });

const QUERY = "(min-width: 1000px) and (prefers-reduced-motion: no-preference)";
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/** A brand swing tag hanging from a strap (React Bits Lanyard). Drag it and it swings. Desktop only, so phones never start WebGL. */
export function HangingTag() {
  const show = useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
  if (!show) return null;
  return (
    <div className="a-tag" aria-hidden="true">
      <Lanyard
        frontImage="/img/tag/front.svg"
        backImage="/img/tag/back.svg"
        imageFit="cover"
        cardColor="#000000"
        finish="matte"
        cornerRadius={0.12}
        size={0.62}
        anchor="center"
        strapLength={0.55}
        strapColor="#ffffff"
        strapWidth={0.5}
        metal="silver"
        breeze={0.35}
      />
    </div>
  );
}
