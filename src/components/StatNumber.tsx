"use client";

import NumberFlow from "@number-flow/react";
import { useEffect, useRef, useState } from "react";

/** A number whose digits roll up from 0 when it scrolls into view (NumberFlow). */
export function StatNumber({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setShown(value);
        io.disconnect();
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [value]);

  return (
    <span ref={ref} className="stat-num">
      <NumberFlow value={shown} suffix={suffix} trend={1} transformTiming={{ duration: 1600, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }} spinTiming={{ duration: 1600, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }} />
    </span>
  );
}
