import generated from "./plates.generated.json";

/**
 * Image registry. Generated plates (scripts/render-plates.mjs) are PLACEHOLDER
 * photography. Replace an entry's src/width/height/blurDataURL with the real
 * photograph (keep the id) and every component that uses it updates.
 */
export type Plate = { src: string; width: number; height: number; blurDataURL: string; placeholder?: boolean };
export type PlateId = keyof typeof generated;

export const plates = generated as Record<PlateId, Plate>;
export const plate = (id: PlateId) => plates[id];
