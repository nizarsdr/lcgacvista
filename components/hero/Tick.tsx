"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Text whose digits roll to a new value: each digit cycles briefly and settles,
 * left to right, while letters and punctuation switch at once. Set in a
 * tabular face, so nothing shifts. Immediate when reduced motion is on.
 */
export function Tick({ value, className = "", duration = 900 }: { value: string; className?: string; duration?: number }) {
  const [shown, setShown] = useState(value);
  const prev = useRef(value);

  useEffect(() => {
    if (value === prev.current) return;
    prev.current = value;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(value);
      return;
    }
    const chars = [...value];
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const t = (now - start) / duration;
      const out = chars.map((c, i) => {
        if (!/\d/.test(c)) return c;
        const settleAt = 0.35 + (i / chars.length) * 0.65;
        return t >= settleAt ? c : String(Math.floor(Math.random() * 10));
      });
      setShown(out.join(""));
      if (t < 1) raf = requestAnimationFrame(step);
      else setShown(value);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);

  return (
    <span className={className} aria-hidden="true">
      {shown}
    </span>
  );
}
