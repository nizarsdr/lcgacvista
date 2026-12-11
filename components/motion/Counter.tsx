"use client";

import { useEffect, useRef, useState } from "react";

/** Counts up to `value` once, when scrolled into view. Tabular, zero-padded. */
export function Counter({ value, pad = 2, duration = 1400, className = "" }: { value: number; pad?: number; duration?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(value); // server renders the final value

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setN(0);
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        setN(Math.round(value * (1 - Math.pow(1 - t, 4))));
        if (t < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value, duration]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`} lang="en">
      <span aria-hidden="true">{String(n).padStart(pad, "0")}</span>
      <span className="sr-only">{value}</span>
    </span>
  );
}
