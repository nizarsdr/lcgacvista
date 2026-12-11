import type { EmirateId, Localized } from "@/lib/types";

/**
 * Reference points for the distance table and the coast map. Coordinates are
 * approximate public reference points (airport and district centres), used
 * only to compute straight-line distances. They are not addresses.
 */
export type Landmark = { id: string; name: Localized; coords: readonly [number, number]; emirate: EmirateId; kind: "airport" | "district" | "culture" };

export const landmarks: Landmark[] = [
  { id: "dxb", name: { en: "Dubai International Airport", ar: "مطار دبي الدولي" }, coords: [25.2532, 55.3657], emirate: "dubai", kind: "airport" },
  { id: "dwc", name: { en: "Al Maktoum International Airport", ar: "مطار آل مكتوم الدولي" }, coords: [24.896, 55.1614], emirate: "dubai", kind: "airport" },
  { id: "difc", name: { en: "DIFC", ar: "مركز دبي المالي العالمي" }, coords: [25.2131, 55.2817], emirate: "dubai", kind: "district" },
  { id: "auh", name: { en: "Zayed International Airport", ar: "مطار زايد الدولي" }, coords: [24.433, 54.6511], emirate: "abu-dhabi", kind: "airport" },
  { id: "adgm", name: { en: "ADGM, Al Maryah Island", ar: "سوق أبوظبي العالمي، جزيرة الماريه" }, coords: [24.5011, 54.3887], emirate: "abu-dhabi", kind: "district" },
  { id: "louvre", name: { en: "Louvre Abu Dhabi", ar: "اللوفر أبوظبي" }, coords: [24.5337, 54.3983], emirate: "abu-dhabi", kind: "culture" },
  { id: "rkt", name: { en: "Ras Al Khaimah International Airport", ar: "مطار رأس الخيمة الدولي" }, coords: [25.6135, 55.9388], emirate: "rak", kind: "airport" },
  { id: "rak-city", name: { en: "Ras Al Khaimah city centre", ar: "وسط مدينة رأس الخيمة" }, coords: [25.7895, 55.9432], emirate: "rak", kind: "district" },
];
