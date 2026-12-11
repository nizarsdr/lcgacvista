/**
 * Fine-line skyline elevations used as the region selector. Abstract and
 * architectural: massing, not landmarks portrayed in detail.
 * Drawn on a 480 × 160 grid, baseline y = 150. Each path draws in sequence.
 */
export type EmirateId = "dubai" | "abu-dhabi" | "rak";

export const skylines: Record<EmirateId, { coords: string; paths: string[] }> = {
  dubai: {
    coords: "25.20° N 55.27° E",
    paths: [
      "M0 150H480",
      "M18 150V122H40V150M46 150V106H66V150",
      // twisting tower: outline and helical banding
      "M80 150V68H96V150M80 136L96 128M80 120L96 112M80 104L96 96M80 88L96 80",
      "M104 150V94H120V150M126 150V82H140V150M146 150V112H160V150",
      // the supertall, tapering in setbacks to a spire
      "M214 150V122H220V98H225V76H229V54H232V34L234 8L236 34V54H239V76H243V98H248V122H254V150",
      "M262 150V104H276V150",
      // twin towers with raked crowns
      "M298 150V66L312 54V150M318 150V82L330 72V150",
      "M342 150V100H362V150M368 150V88H382V150M390 150V114H412V150M420 150V128H462V150",
    ],
  },
  "abu-dhabi": {
    coords: "24.47° N 54.37° E",
    paths: [
      "M0 150H480",
      // corniche towers with curved crowns
      "M42 150V64Q50 50 62 58V150M70 150V76Q78 62 90 70V150M98 150V58Q106 44 118 52V150",
      "M126 150V88Q134 76 146 84V150M154 150V100Q162 90 172 96V150",
      // disc-shaped headquarters on its base
      "M226 150V140M196 114A30 30 0 1 0 256 114A30 30 0 1 0 196 114",
      // cultural district: a low, flat canopy over pavilions
      "M288 136Q344 114 400 136M300 150V140H318V150M330 150V136H352V150M364 150V140H386V150",
      "M412 150V120H428V150M434 150V108H448V150M454 150V126H470V150",
    ],
  },
  rak: {
    coords: "25.79° N 55.94° E",
    paths: [
      // mountain ridge behind the coast
      "M0 118L36 96L64 104L102 70L132 88L162 60L204 94L244 80L284 102L324 74L364 98L404 84L444 106L480 98",
      "M0 150H480",
      // the island and its towers
      "M150 146H360",
      "M168 146V102H182V146M190 146V90H202V146M212 146V110H228V146",
      "M244 146V76H256V146M264 146V96H278V146",
      "M294 146V112H314V146M328 146V122H344V146",
    ],
  },
};

/**
 * PLACEHOLDER counts until Stage 3 derives them from content/properties.ts.
 */
export const emirateCounts: Record<EmirateId, number> = { dubai: 4, "abu-dhabi": 2, rak: 2 };
