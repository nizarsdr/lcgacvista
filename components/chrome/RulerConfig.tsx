"use client";

import { useEffect } from "react";
import { rulerStore, type RulerState } from "@/lib/rulerStore";

/** Sets the ruler for the current page; resets when the page unmounts. */
export function RulerConfig(props: Partial<RulerState>) {
  const key = JSON.stringify(props);
  useEffect(() => {
    rulerStore.set(JSON.parse(key) as Partial<RulerState>);
    return () => rulerStore.reset();
  }, [key]);
  return null;
}
