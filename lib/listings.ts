import { communities } from "@/content/communities";
import { properties } from "@/content/properties";
import type { CompletionStatus, EmirateId, Property, PropertyType } from "./types";

/**
 * Listing queries. The only door to content/properties.ts: swap the import for
 * a CMS client and every page follows.
 *
 * COMPLIANCE: listings without an advertising permit number never leave this
 * module. (Placeholder numbers pass in preview; STRICT_LISTINGS=1 at build
 * time rejects them, see scripts/check-listings.mjs.)
 */
const hasPermit = (p: Property) => p.permit.number.trim().length > 0;

export const listings: Property[] = properties.filter(hasPermit);
export const featured = listings.filter((p) => p.featured);

export const refToSlug = (ref: string) => ref.toLowerCase();
export const getListing = (slug: string) => listings.find((p) => refToSlug(p.ref) === slug.toLowerCase());

export const countByEmirate = (e: EmirateId) => listings.filter((p) => p.emirate === e).length;
export const communitiesWithListings = () => communities.filter((c) => listings.some((p) => p.community === c.slug));

/** Price bands in AED. "request" = price on request. */
export const priceBands = [
  { id: "lt5", max: 5_000_000 },
  { id: "5-15", min: 5_000_000, max: 15_000_000 },
  { id: "15-30", min: 15_000_000, max: 30_000_000 },
  { id: "gt30", min: 30_000_000 },
  { id: "request" },
] as const;
export type PriceBandId = (typeof priceBands)[number]["id"];

export type Filters = {
  emirate?: EmirateId;
  community?: string;
  type?: PropertyType;
  beds?: string; // "0".."4" or "5+"
  price?: PriceBandId;
  status?: CompletionStatus;
};
export type SortKey = "ref" | "community" | "type" | "size" | "price";

export function applyFilters(list: Property[], f: Filters) {
  return list.filter((p) => {
    if (f.emirate && p.emirate !== f.emirate) return false;
    if (f.community && p.community !== f.community) return false;
    if (f.type && p.type !== f.type) return false;
    if (f.status && p.status !== f.status) return false;
    if (f.beds) {
      if (p.bedrooms === null) return false;
      if (f.beds === "5+" ? p.bedrooms < 5 : p.bedrooms !== Number(f.beds)) return false;
    }
    if (f.price) {
      const band = priceBands.find((b) => b.id === f.price);
      if (!band) return true;
      if (band.id === "request") return p.price === null;
      if (p.price === null) return false;
      if ("min" in band && p.price < band.min) return false;
      if ("max" in band && p.price >= band.max) return false;
    }
    return true;
  });
}

export function sortListings(list: Property[], key: SortKey, dir: "asc" | "desc", communityName: (slug: string) => string) {
  const m = dir === "asc" ? 1 : -1;
  const val = (p: Property): string | number => {
    switch (key) {
      case "ref": return p.ref;
      case "community": return communityName(p.community);
      case "type": return p.type;
      case "size": return p.sizeSqft;
      // price on request sorts last in both directions
      case "price": return p.price ?? (dir === "asc" ? Number.MAX_SAFE_INTEGER : -1);
    }
  };
  return [...list].sort((a, b) => {
    const va = val(a), vb = val(b);
    return (typeof va === "number" && typeof vb === "number" ? va - vb : String(va).localeCompare(String(vb))) * m;
  });
}
