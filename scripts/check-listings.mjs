/**
 * Compliance gate, run before every build (npm "prebuild", Vercel included).
 *  - Fails if any listing has no advertising permit number.
 *  - With STRICT_LISTINGS=1 (set it in the production environment before
 *    launch) also fails on placeholder permit numbers, so no listing can go
 *    live without its real Trakheesi / authority permit.
 * Run: node --experimental-strip-types scripts/check-listings.mjs
 */
import { properties } from "../content/properties.ts";

const strict = process.env.STRICT_LISTINGS === "1";
const isPlaceholder = (s) => /placeholder|\[|\]/i.test(s);
const errors = [];
const warnings = [];

for (const p of properties) {
  const n = p.permit?.number?.trim() ?? "";
  if (!n) errors.push(`${p.ref}: missing advertising permit number`);
  else if (isPlaceholder(n)) (strict ? errors : warnings).push(`${p.ref}: placeholder permit number`);
  if (!p.permit?.authority?.trim()) errors.push(`${p.ref}: missing permit authority`);
}

if (warnings.length) console.warn(`check-listings: ${warnings.length} placeholder permit(s); allowed outside STRICT_LISTINGS.`);
if (errors.length) {
  console.error("check-listings failed:\n  " + errors.join("\n  "));
  process.exit(1);
}
console.log(`check-listings: ${properties.length} listings checked${strict ? " (strict)" : ""}.`);
