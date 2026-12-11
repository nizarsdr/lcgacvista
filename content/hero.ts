import type { PlateId } from "./plates";

/**
 * Hero stills and the data that ticks in the corner while each is shown.
 * PLACEHOLDER CONTENT: references, floors and orientations are invented for
 * layout. Coordinates are community-level (public landmarks), not addresses.
 * Stage 3 links each still to its listing in content/properties.ts.
 */
export type HeroStill = {
  plate: PlateId;
  ref: string;
  community: { en: string; ar: string };
  emirate: "dubai" | "abu-dhabi" | "rak";
  floor: number;
  floors: number;
  /** Bearing the main windows face, degrees from north. */
  orientation: number;
  coords: readonly [number, number];
};

export const heroStills: HeroStill[] = [
  { plate: "hero-downtown", ref: "LVP-0101", community: { en: "Downtown Dubai", ar: "وسط مدينة دبي" }, emirate: "dubai", floor: 64, floors: 78, orientation: 315, coords: [25.1972, 55.2744] },
  { plate: "hero-marina", ref: "LVP-0103", community: { en: "Dubai Marina", ar: "دبي مارينا" }, emirate: "dubai", floor: 47, floors: 61, orientation: 290, coords: [25.0805, 55.1403] },
  { plate: "hero-saadiyat", ref: "LVP-0201", community: { en: "Saadiyat Island", ar: "جزيرة السعديات" }, emirate: "abu-dhabi", floor: 2, floors: 2, orientation: 340, coords: [24.545, 54.434] },
  { plate: "hero-marjan", ref: "LVP-0301", community: { en: "Al Marjan Island", ar: "جزيرة المرجان" }, emirate: "rak", floor: 21, floors: 32, orientation: 105, coords: [25.683, 55.738] },
];

/** Seconds each still holds before the next crossfade. */
export const HERO_INTERVAL = 7;
