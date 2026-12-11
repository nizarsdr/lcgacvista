import type { Dictionary } from "@/content/dictionaries/en";
import { communityBySlug } from "@/content/communities";
import { bearingToPoint, formatArea, formatPrice, pad } from "./format";
import type { Locale } from "./i18n";
import type { Property } from "./types";

/** Localized display strings for a listing, shared by rail, table, gallery and data sheet. */
export type ListingLabels = Dictionary["listing"];

export function floorText(p: Property) {
  if (p.floor !== null && p.floors !== null) return `FL ${pad(p.floor)} / ${pad(p.floors)}`;
  if (p.type === "villa" && p.floors) return p.floors > 1 ? `G+${p.floors - 1}` : "G";
  return "—";
}

export function bedsText(p: Property, t: ListingLabels) {
  if (p.bedrooms === null) return t.notApplicable;
  return p.bedrooms === 0 ? t.studio : String(p.bedrooms);
}

export function view(p: Property, t: ListingLabels, locale: Locale) {
  const community = communityBySlug(p.community);
  const area = formatArea(p.sizeSqft);
  return {
    community: community?.name[locale] ?? p.community,
    type: t.types[p.type],
    status: t.statuses[p.status],
    floor: floorText(p),
    beds: bedsText(p, t),
    sqft: area.sqft,
    sqm: area.sqm,
    price: formatPrice(p.price, t.onRequest),
    orientation: `${bearingToPoint(p.orientation)} ${pad(p.orientation, 3)}°`,
    views: p.views.map((v) => t.views[v]).join(" · "),
  };
}

/** Caption for the window side of a plan: "Facing north-west · 315°". */
export function floorplanFacing(p: Property, facing: string) {
  return `${facing} · ${pad(p.orientation, 3)}°`;
}
