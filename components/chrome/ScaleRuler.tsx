"use client";

import { useEffect, useRef } from "react";
import { rulerStore } from "@/lib/rulerStore";

/**
 * Persistent vertical scale ruler on the inline-start edge (right edge in Arabic).
 * One tick per metre, a labelled tick every 10 m. As the page scrolls the scale
 * climbs past a fixed readout, like the view from a lift: the readout shows the
 * current elevation and floor. Property pages highlight the unit's floor band.
 *
 * Drawn with difference blending so it reads on light grounds, photographs and
 * navy sections alike. Hidden below 64rem (simplified mobile).
 */
const PX_PER_M = 10;
const POOL = 16;

export function ScaleRuler({ label, floorLabel }: { label: string; floorLabel: string }) {
  const root = useRef<HTMLDivElement>(null);
  const minor = useRef<HTMLDivElement>(null);
  const major = useRef<HTMLDivElement>(null);
  const labels = useRef<(HTMLSpanElement | null)[]>([]);
  const readM = useRef<HTMLSpanElement>(null);
  const readF = useRef<HTMLElement>(null);
  const band = useRef<HTMLDivElement>(null);
  const bandLabel = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let raf = 0;
    const draw = () => {
      raf = 0;
      const el = root.current;
      if (!el || el.clientHeight === 0) return; // display:none below lg (fixed elements have no offsetParent)
      const { height, floorHeight, highlight } = rulerStore.get();
      const h = el.clientHeight;
      const yc = h / 2;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      const e = p * height; // current elevation in metres
      const base = yc + e * PX_PER_M;

      if (minor.current) minor.current.style.backgroundPositionY = `${base % PX_PER_M}px`;
      if (major.current) major.current.style.backgroundPositionY = `${base % (PX_PER_M * 10)}px`;

      // Labels every 10 m, recycled from a fixed pool.
      const span = yc / PX_PER_M;
      const first = Math.max(0, Math.ceil((e - span - 10) / 10) * 10);
      for (let i = 0; i < POOL; i++) {
        const node = labels.current[i];
        if (!node) continue;
        const m = first + i * 10;
        const y = yc - (m - e) * PX_PER_M;
        const visible = m <= height + 10 && y > -20 && y < h + 20 && Math.abs(y - yc) > 16;
        node.style.opacity = visible ? "1" : "0";
        node.style.transform = `translateY(${y - 6}px)`;
        node.textContent = String(m).padStart(3, "0");
      }

      if (readM.current) readM.current.textContent = String(Math.round(e)).padStart(3, "0");
      if (readF.current) readF.current.textContent = String(Math.max(0, Math.floor(e / floorHeight))).padStart(2, "0");

      if (band.current) {
        if (highlight) {
          const top = yc - (highlight.to - e) * PX_PER_M;
          const bottom = yc - (highlight.from - e) * PX_PER_M;
          band.current.style.display = "block";
          band.current.style.transform = `translateY(${top}px)`;
          band.current.style.height = `${Math.max(2, bottom - top)}px`;
          if (bandLabel.current) bandLabel.current.textContent = highlight.label;
        } else band.current.style.display = "none";
      }
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(draw); };
    draw();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    const unsub = rulerStore.subscribe(on);
    // Content height changes (images, fonts) move the scroll range.
    const ro = new ResizeObserver(on);
    ro.observe(document.body);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      unsub();
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={root}
      aria-hidden="true"
      className="pointer-events-none fixed bottom-0 start-0 top-[var(--nav-h)] z-40 hidden w-[var(--margin)] overflow-hidden text-white mix-blend-difference lg:block"
    >
      {/* edge line */}
      <div className="absolute inset-y-0 start-0 w-px bg-current opacity-50" />
      {/* minor ticks: every metre */}
      <div
        ref={minor}
        className="absolute inset-y-0 start-0 w-[5px] opacity-45"
        style={{ backgroundImage: `repeating-linear-gradient(to bottom, currentColor 0 1px, transparent 1px ${PX_PER_M}px)` }}
      />
      {/* major ticks: every 10 m */}
      <div
        ref={major}
        className="absolute inset-y-0 start-0 w-[12px] opacity-80"
        style={{ backgroundImage: `repeating-linear-gradient(to bottom, currentColor 0 1px, transparent 1px ${PX_PER_M * 10}px)` }}
      />
      {/* highlighted band (a property's floor) */}
      <div ref={band} className="absolute inset-x-0 top-0 hidden bg-current/25">
        <span ref={bandLabel} className="mono absolute start-[16px] top-1/2 -translate-y-1/2 text-[9px]" lang="en" />
      </div>
      {/* labels */}
      {Array.from({ length: POOL }, (_, i) => (
        <span
          key={i}
          ref={(n) => { labels.current[i] = n; }}
          className="mono absolute start-[16px] top-0 text-[9.5px] leading-none opacity-0"
          lang="en"
        />
      ))}
      {/* fixed readout at mid-height */}
      <div className="absolute inset-x-0 top-1/2 -translate-y-1/2">
        <div className="h-px w-full bg-current" />
        <div className="mono mt-1.5 flex flex-col ps-[16px] text-[9.5px] leading-tight">
          <span className="sr-only">{label}</span>
          <bdi lang="en"><span ref={readM}>000</span> m</bdi>
          <span className="opacity-70">{floorLabel} <bdi lang="en" ref={readF}>00</bdi></span>
        </div>
      </div>
    </div>
  );
}
