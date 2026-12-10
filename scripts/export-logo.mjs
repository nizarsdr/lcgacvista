/**
 * Writes standalone logo files to public/brand/ with the lettering converted to
 * outlines, so they render identically without the font installed.
 *   node scripts/export-logo.mjs
 * Outputs: legac-vista-{navy,white}.svg (lock-up) and legac-vista-mark-{navy,white}.svg.
 * Re-run after swapping in licensed Neue Haas Grotesk files (change FONT_* paths).
 */
import fs from "node:fs";
import opentype from "opentype.js";

const FONT_500 = "node_modules/@fontsource/inter-tight/files/inter-tight-latin-500-normal.woff";
const FONT_400 = "node_modules/@fontsource/inter-tight/files/inter-tight-latin-400-normal.woff";
const toAB = (b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
const f500 = opentype.parse(toAB(fs.readFileSync(FONT_500)));
const f400 = opentype.parse(toAB(fs.readFileSync(FONT_400)));

/** Set a string with tracking (em) and return { d, width }. */
function setText(font, text, size, tracking, x, baseline) {
  let cursor = x;
  const parts = [];
  for (const ch of text) {
    const glyph = font.charToGlyph(ch);
    parts.push(glyph.getPath(cursor, baseline, size).toPathData(2));
    cursor += (glyph.advanceWidth / font.unitsPerEm) * size + tracking * size;
  }
  return { d: parts.join(""), width: cursor - x - tracking * size };
}

// Mark geometry: identical to components/brand/Mark.tsx (48 × 64 grid).
const mark = (color, w = 1.25) => `<g fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="square">
    <circle cx="24" cy="42" r="16"/>
    <path d="M4 42h6M38 42h6M24 58v4"/>
    <path d="M24 30 L27 42 L24 54 L21 42 Z" stroke-linejoin="miter"/>
    <path d="M24 30V6"/>
  </g>
  <rect x="21.5" y="1.5" width="5" height="5" fill="${color}"/>`;

const capTop = 12;
const name = setText(f500, "LEGAC VISTA", 28, 0.22, 70, capTop + 0.727 * 28);
const sub = setText(f400, "PROPERTIES", 12, 0.5, 71, capTop + 0.727 * 28 + 10 + 0.727 * 12);
const width = Math.ceil(70 + Math.max(name.width, sub.width) + 2);

const lockup = (color) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} 64" width="${width * 2}" height="128" role="img" aria-label="LegaC Vista Properties">
  <title>LegaC Vista Properties</title>
  ${mark(color)}
  <path fill="${color}" d="${name.d}"/>
  <path fill="${color}" d="${sub.d}"/>
</svg>
`;
const markOnly = (color) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 64" width="96" height="128" role="img" aria-label="LegaC Vista">
  <title>LegaC Vista</title>
  ${mark(color)}
</svg>
`;

fs.mkdirSync("public/brand", { recursive: true });
for (const [tone, color] of [["navy", "#141C2B"], ["white", "#FFFFFF"]]) {
  fs.writeFileSync(`public/brand/legac-vista-${tone}.svg`, lockup(color));
  fs.writeFileSync(`public/brand/legac-vista-mark-${tone}.svg`, markOnly(color));
}
console.log("Wrote public/brand/*.svg, lock-up width", width);
