"use client";

import { useEffect, useState } from "react";

/** House easing, shared by GSAP and CSS (--ease-vista). Nothing bouncy. */
export const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
/** The same curve for GSAP via CustomEase-free approximation: expo.out is visually closest. */
export const GSAP_EASE = "expo.out";
export const DUR = { short: 0.8, base: 1.1, long: 1.4 } as const;

/** True when the visitor asked for reduced motion. Updates live. */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

/** True on devices with a precise pointer and hover (desktop). Effects like the cursor follower need it. */
export function useFinePointer() {
  const [fine, setFine] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const on = () => setFine(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return fine;
}

export const isRTL = () => typeof document !== "undefined" && document.documentElement.dir === "rtl";
