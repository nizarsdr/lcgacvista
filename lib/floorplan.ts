import type { Property } from "@/lib/types";
import { sqftToSqm } from "@/lib/format";

/**
 * Schematic floor plans generated from the listing data (size, bedrooms,
 * bathrooms, type). PLACEHOLDER: these are diagrams for layout and motion, not
 * the unit's real plan. Replace with the developer's plan (SVG) per listing.
 *
 * Units are metres. The window side (the listing's orientation) is the top
 * edge, y = 0; the plan is drawn with a north arrow rotated to match.
 */
export type RoomKey =
  | "living" | "dining" | "kitchen" | "bedroom" | "primary" | "bath" | "entry" | "hall"
  | "terrace" | "majlis" | "maid" | "core" | "wc" | "open" | "garden";

export type Room = { key: RoomKey; n?: number; x: number; y: number; w: number; h: number };
export type Level = { id: "main" | "ground" | "first"; w: number; d: number; rooms: Room[] };
export type Plan =
  | { kind: "rooms"; levels: Level[] }
  | { kind: "plot"; w: number; d: number; setback: number };

type Cell = { key: RoomKey; n?: number; fixed?: number; weight?: number };

const r1 = (v: number) => Math.round(v * 10) / 10;

/** Lay a row of cells across width W at y with depth h. Fixed widths first, the rest by weight. */
function band(y: number, h: number, W: number, cells: Cell[]): Room[] {
  const fixed = cells.reduce((s, c) => s + (c.fixed ?? 0), 0);
  const weights = cells.reduce((s, c) => s + (c.fixed ? 0 : (c.weight ?? 1)), 0);
  const free = Math.max(0, W - fixed);
  let x = 0;
  return cells.map((c) => {
    const w = c.fixed ?? (free * (c.weight ?? 1)) / weights;
    const room = { key: c.key, n: c.n, x: r1(x), y: r1(y), w: r1(w), h: r1(h) };
    x += w;
    return room;
  });
}

function dims(area: number, aspect: number) {
  const w = Math.sqrt(area * aspect);
  return { w: r1(w), d: r1(area / w) };
}

function apartment(sqm: number, beds: number, baths: number, penthouse: boolean): Level {
  const { w: W, d: D } = dims(sqm, beds >= 3 ? 1.9 : 1.6);
  if (beds === 0) {
    return {
      id: "main", w: W, d: D,
      rooms: [
        ...band(0, D * 0.62, W, [{ key: "living" }]),
        ...band(D * 0.62, D * 0.38, W, [{ key: "kitchen", weight: 1.2 }, { key: "entry", weight: 0.8 }, { key: "bath", weight: 1 }]),
      ],
    };
  }
  const dT = D * 0.5;
  const hall = 1.4;
  const dB = D - dT - hall;
  // Window band: living, the primary bedroom, and on larger units a second bedroom.
  const top: Cell[] = [{ key: "living", weight: beds >= 3 ? 1.7 : 1.4 }, { key: "primary", n: 1, weight: 1 }];
  if (beds >= 4) top.push({ key: "bedroom", n: 2, weight: 0.8 });
  const back: Cell[] = [{ key: "kitchen", weight: 1.3 }, { key: "entry", fixed: Math.max(2, W * 0.09) }];
  const backBeds = beds - (beds >= 4 ? 2 : 1);
  const bathCount = Math.max(1, Math.min(baths, beds + 1));
  for (let i = 0; i < backBeds; i++) {
    back.push({ key: "bedroom", n: (beds >= 4 ? 3 : 2) + i, weight: 1.1 });
    if (i < bathCount - 1) back.push({ key: "bath", fixed: 2.4 });
  }
  back.push({ key: "bath", fixed: 2.6 });
  if (penthouse && beds >= 4) back.push({ key: "maid", fixed: 2.6 });
  const rooms = [...band(0, dT, W, top), ...band(dT, hall, W, [{ key: "hall" }]), ...band(dT + hall, dB, W, back)];
  if (penthouse) rooms.unshift({ key: "terrace", x: 0, y: -3, w: W, h: 3 });
  return { id: "main", w: W, d: D, rooms };
}

function commercial(sqm: number): Level {
  const { w: W, d: D } = dims(sqm, 1.5);
  const cw = W * 0.22;
  const ch = D * 0.36;
  const cx = (W - cw) / 2;
  const cy = (D - ch) / 2;
  return {
    id: "main", w: W, d: D,
    rooms: [
      { key: "open", x: 0, y: 0, w: W, h: D },
      { key: "core", x: r1(cx), y: r1(cy), w: r1(cw), h: r1(ch) },
      { key: "wc", x: r1(cx + cw), y: r1(cy), w: 3, h: r1(ch / 2) },
      { key: "wc", x: r1(cx + cw), y: r1(cy + ch / 2), w: 3, h: r1(ch / 2) },
    ],
  };
}

function villa(sqm: number, beds: number): Level[] {
  const ground = sqm * 0.55;
  const { w: W, d: D } = dims(ground, 1.55);
  const dT = D * 0.52;
  const g: Level = {
    id: "ground", w: W, d: D,
    rooms: [
      { key: "garden", x: 0, y: -5, w: W, h: 5 },
      ...band(0, dT, W, [{ key: "living", weight: 1.5 }, { key: "dining", weight: 1 }, { key: "majlis", weight: 1 }]),
      ...band(dT, D - dT, W, [{ key: "kitchen", weight: 1.3 }, { key: "entry", weight: 0.9 }, { key: "bedroom", n: beds, weight: 1 }, { key: "bath", fixed: 2.6 }, { key: "maid", fixed: 2.8 }]),
    ],
  };
  const upper = beds - 1;
  const topBeds = Math.min(2, upper);
  const top: Cell[] = [{ key: "primary", n: 1, weight: 1.4 }];
  for (let i = 1; i < topBeds; i++) top.push({ key: "bedroom", n: 1 + i, weight: 1 });
  const back: Cell[] = [];
  for (let i = topBeds; i < upper; i++) {
    back.push({ key: "bedroom", n: 1 + i, weight: 1 });
    back.push({ key: "bath", fixed: 2.4 });
  }
  back.push({ key: "hall", weight: 0.8 }, { key: "bath", fixed: 2.8 });
  const f: Level = {
    id: "first", w: W, d: D,
    rooms: [{ key: "terrace", x: 0, y: -3, w: r1(W * 0.6), h: 3 }, ...band(0, dT, W, top), ...band(dT, D - dT, W, back)],
  };
  return [g, f];
}

export function planFor(p: Property): Plan {
  const sqm = sqftToSqm(p.sizeSqft);
  switch (p.type) {
    case "plot": {
      const area = sqftToSqm(p.plotSqft ?? p.sizeSqft);
      const { w, d } = dims(area, 1.3);
      return { kind: "plot", w, d, setback: 4 };
    }
    case "commercial":
      return { kind: "rooms", levels: [commercial(sqm)] };
    case "villa":
      return { kind: "rooms", levels: villa(sqm, p.bedrooms ?? 4) };
    default:
      return { kind: "rooms", levels: [apartment(sqm, p.bedrooms ?? 1, p.bathrooms ?? 1, p.type === "penthouse")] };
  }
}
