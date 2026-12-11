import type { PlateId } from "@/content/plates";

/**
 * Listing schema. Shaped so it maps 1:1 onto a CMS document (e.g. a Sanity
 * "property" type): swap content/properties.ts for a fetch and keep this type.
 */

export type Localized = { en: string; ar: string };
export type EmirateId = "dubai" | "abu-dhabi" | "rak";
export type PropertyType = "apartment" | "penthouse" | "villa" | "plot" | "commercial";
export type CompletionStatus = "ready" | "off-plan";
export type ViewKey = "sea" | "marina" | "skyline" | "golf" | "desert" | "canal" | "mountains" | "park" | "cultural-district";

export type Community = {
  slug: string;
  emirate: EmirateId;
  name: Localized;
  coords: readonly [number, number];
  /** One-line description for indexes; the full essay lives on the community page (Stage 5). */
  line: Localized;
};

/**
 * What the main windows look out on, for the view simulator. Bearings in
 * degrees from north; ranges run clockwise from the first to the second value
 * and may wrap through north. PLACEHOLDER: set from a site visit per listing.
 */
export type Outlook = {
  /** Open water: no buildings in the foreground. */
  sea?: readonly [number, number];
  /** A distant skyline on the horizon (across water or open ground). */
  far?: readonly [number, number];
  /** Low ridge line far inland. */
  mountains?: readonly [number, number];
  /** Foreground building density, 0 (open) to 1 (dense city). */
  density: number;
  /** Named views, placed on the panorama by bearing. */
  marks: { view: ViewKey; bearing: number }[];
};

export type Property = {
  /** House reference, LVP-EENN (EE = emirate block, NN = sequence). Also the URL slug, lowercased. */
  ref: string;
  title: Localized;
  summary: Localized;
  type: PropertyType;
  status: CompletionStatus;
  emirate: EmirateId;
  community: string; // Community.slug
  building: Localized;
  developer: string;
  completion: number; // year
  /** Floor of the unit and storeys of the building; null for villas and plots. */
  floor: number | null;
  floors: number | null;
  /** Building height in metres and the unit's elevation, for the cross-section and the ruler. */
  buildingHeight: number | null;
  coords: readonly [number, number];
  /** Bearing the main windows face, degrees from north. */
  orientation: number;
  views: ViewKey[];
  sizeSqft: number;
  plotSqft?: number;
  bedrooms: number | null; // 0 = studio, null = not applicable
  bathrooms: number | null;
  /** AED per sq ft per year; null where not applicable or not yet set. */
  serviceCharge: number | null;
  freehold: boolean;
  /** Asking price in AED; null = price on request. */
  price: number | null;
  /**
   * Advertising permit (Dubai: DLD Trakheesi; Abu Dhabi and Ras Al Khaimah:
   * the competent authority, to be confirmed with counsel).
   *
   * COMPLIANCE: a listing must not go live without its permit number. The
   * number is displayed on every listing view. scripts/check-listings.mjs
   * fails the build on a missing permit, and in strict mode (STRICT_LISTINGS=1,
   * set for production launch) also on placeholder numbers.
   */
  permit: { number: string; authority: string };
  plates: { main: PlateId; gallery: PlateId[] };
  outlook: Outlook;
  /** Short note on the building and developer. PLACEHOLDER copy until verified. */
  note: Localized;
  featured?: boolean;
};
