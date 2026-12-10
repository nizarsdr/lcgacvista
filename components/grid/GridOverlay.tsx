"use client";

import { useEffect, useState } from "react";

/**
 * Design aid: Shift + G toggles the 12-column grid over the page.
 * Hidden from assistive technology; never shown unless toggled.
 */
export function GridOverlay() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      if (e.shiftKey && (e.key === "G" || e.key === "g")) setOn((v) => !v);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!on) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90]">
      <div className="frame grid-12 h-full">
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} className={`h-full bg-steel/15 outline outline-1 outline-steel/40 ${i >= 4 ? "hidden md:block" : ""}`} />
        ))}
      </div>
    </div>
  );
}
