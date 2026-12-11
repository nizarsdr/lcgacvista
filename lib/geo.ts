/** Great-circle distance in km (haversine). */
export function distanceKm(a: readonly [number, number], b: readonly [number, number]) {
  const R = 6371;
  const rad = Math.PI / 180;
  const dLat = (b[0] - a[0]) * rad;
  const dLon = (b[1] - a[1]) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Initial bearing from a to b, degrees from north. */
export function bearingDeg(a: readonly [number, number], b: readonly [number, number]) {
  const rad = Math.PI / 180;
  const y = Math.sin((b[1] - a[1]) * rad) * Math.cos(b[0] * rad);
  const x = Math.cos(a[0] * rad) * Math.sin(b[0] * rad) - Math.sin(a[0] * rad) * Math.cos(b[0] * rad) * Math.cos((b[1] - a[1]) * rad);
  return ((Math.atan2(y, x) / rad) + 360) % 360;
}

/** Is bearing b inside the clockwise range [from, to] (which may wrap through north)? */
export function inRange(b: number, r?: readonly [number, number]) {
  if (!r) return false;
  const [from, to] = r;
  const x = ((b % 360) + 360) % 360;
  return from <= to ? x >= from && x <= to : x >= from || x <= to;
}

/** Signed smallest difference a - b in degrees, in (-180, 180]. */
export function angleDiff(a: number, b: number) {
  return ((((a - b) % 360) + 540) % 360) - 180;
}

/**
 * Equirectangular projection corrected for latitude (true at the box's mid
 * latitude). Returns SVG units for a box of width w.
 */
export type Bounds = { west: number; east: number; south: number; north: number };
export const UAE_BOUNDS: Bounds = { west: 51.5, east: 56.45, south: 23.9, north: 26.15 };

/** A view onto each emirate's coast, for the property and community maps. */
export const EMIRATE_BOUNDS: Record<"dubai" | "abu-dhabi" | "rak", Bounds> = {
  dubai: { west: 54.85, east: 55.75, south: 24.92, north: 25.36 },
  "abu-dhabi": { west: 54.0, east: 54.95, south: 24.3, north: 24.74 },
  rak: { west: 55.45, east: 56.2, south: 25.45, north: 25.9 },
};

const kOf = (b: Bounds) => Math.cos((((b.north + b.south) / 2) * Math.PI) / 180);
export function project([lat, lon]: readonly [number, number], w: number, b: Bounds = UAE_BOUNDS) {
  const k = kOf(b);
  const s = w / ((b.east - b.west) * k);
  return [(lon - b.west) * k * s, (b.north - lat) * s] as const;
}
export function projectedHeight(w: number, b: Bounds = UAE_BOUNDS) {
  return (w / ((b.east - b.west) * kOf(b))) * (b.north - b.south);
}

/**
 * Simplified sun position for the UAE (≈25° N), equinox day. Indicative only:
 * enough to show where the light comes from at a given hour.
 * Returns azimuth (degrees from north) and altitude (degrees).
 */
export function sunAt(hour: number) {
  const t = (hour - 6.15) / 12.2; // sunrise ≈ 06:10, sunset ≈ 18:20
  const altitude = Math.sin(Math.PI * t) * 65;
  const azimuth = 90 + t * 180;
  return { azimuth, altitude };
}
