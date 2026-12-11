"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Adds `is-drawn` once the element is a quarter into the viewport. Children
 * with `.draw` (SVG strokes with pathLength="1") draw themselves; `.draw-fade`
 * fades in. Stagger with the CSS variable --d (a delay). Reduced motion: drawn
 * from the start (see globals.css).
 */
export function DrawOnView({ children, className = "", as: Tag = "div" }: { children: ReactNode; className?: string; as?: "div" | "figure" }) {
  const ref = useRef<HTMLElement>(null);
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setDrawn(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -25% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref as React.RefObject<never>} className={`${className} ${drawn ? "is-drawn" : ""}`}>
      {children}
    </Tag>
  );
}
