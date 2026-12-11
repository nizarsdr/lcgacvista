"use client";

import { useEffect, useRef } from "react";
import { useFinePointer, useReducedMotion } from "@/lib/motion";

/**
 * Hairline cursor follower: a small square that trails the pointer and opens
 * over interactive elements. Desktop only, off for reduced motion. The native
 * cursor stays visible: this is a detail, not a replacement.
 */
export function Cursor() {
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!fine || reduced) return;
    const el = ref.current;
    if (!el) return;
    let x = -100, y = -100, tx = -100, ty = -100, raf = 0, active = false;

    const loop = () => {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.1 ? requestAnimationFrame(loop) : 0;
    };
    const move = (e: PointerEvent) => {
      tx = e.clientX; ty = e.clientY;
      if (!active) { active = true; x = tx; y = ty; el.style.opacity = "1"; }
      const target = e.target as Element | null;
      const hot = !!target?.closest("a, button, [role='button'], input, select, textarea, label, [data-cursor]");
      el.dataset.hot = hot ? "true" : "false";
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const leave = () => { active = false; el.style.opacity = "0"; };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(raf);
    };
  }, [fine, reduced]);

  if (!fine || reduced) return null;
  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-hot="false"
      className="pointer-events-none fixed left-0 top-0 z-[95] h-6 w-6 border border-white opacity-0 mix-blend-difference transition-[width,height,opacity] duration-500 ease-vista data-[hot=true]:h-11 data-[hot=true]:w-11"
    />
  );
}
