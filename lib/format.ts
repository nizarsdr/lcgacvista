/** Formatting helpers: tabular, unit-explicit, never rounded for effect. */

const POINTS_16 = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"] as const;

/** 315 → "NW" (16-point compass). */
export function bearingToPoint(deg: number) {
  return POINTS_16[Math.round((((deg % 360) + 360) % 360) / 22.5) % 16]!;
}

/** [25.1972, 55.2744] → "25.1972° N  55.2744° E" */
export function formatCoords([lat, lon]: readonly [number, number]) {
  const la = `${Math.abs(lat).toFixed(4)}° ${lat >= 0 ? "N" : "S"}`;
  const lo = `${Math.abs(lon).toFixed(4)}° ${lon >= 0 ? "E" : "W"}`;
  return `${la}  ${lo}`;
}

export const pad = (n: number, len = 2) => String(n).padStart(len, "0");

/** Square feet ↔ square metres. */
export const sqftToSqm = (sqft: number) => sqft * 0.09290304;
export const formatNumber = (n: number, locale = "en-GB", digits = 0) =>
  new Intl.NumberFormat(locale, { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(n);

const POINTS_8 = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"] as const;
export type Point8 = (typeof POINTS_8)[number];
/** 315 → "NW" (8-point, for words in copy). */
export function bearingToPoint8(deg: number): Point8 {
  return POINTS_8[Math.round((((deg % 360) + 360) % 360) / 45) % 8]!;
}

/** AED price with grouping, or the localized "on request". Latin digits in both locales (UAE convention). */
export function formatPrice(price: number | null, onRequest: string) {
  return price === null ? onRequest : `AED ${new Intl.NumberFormat("en-GB").format(price)}`;
}

/** "6,420 sq ft" and "596 m²" */
export function formatArea(sqft: number) {
  return {
    sqft: `${new Intl.NumberFormat("en-GB").format(sqft)} sq ft`,
    sqm: `${new Intl.NumberFormat("en-GB").format(Math.round(sqftToSqm(sqft)))} m²`,
  };
}
