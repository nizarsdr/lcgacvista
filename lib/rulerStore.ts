"use client";

/**
 * Configuration for the vertical scale ruler. Pages set it with <RulerConfig />:
 * the home page climbs a notional tower; a property page passes the real
 * building height and highlights the unit's floor (Stage 4).
 */
export type RulerState = {
  /** Height in metres that a full scroll of the page represents. */
  height: number;
  /** Floor-to-floor height in metres, for the floor readout. */
  floorHeight: number;
  /** Optional band to highlight, e.g. the unit's floor. */
  highlight?: { from: number; to: number; label: string };
};

const DEFAULT: RulerState = { height: 320, floorHeight: 4 };
let state: RulerState = DEFAULT;
const listeners = new Set<() => void>();

export const rulerStore = {
  get: () => state,
  set(next: Partial<RulerState>) {
    state = { ...DEFAULT, ...next };
    listeners.forEach((l) => l());
  },
  reset() {
    state = DEFAULT;
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};
