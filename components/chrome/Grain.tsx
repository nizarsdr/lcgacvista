/**
 * 3% film grain over the whole page. An SVG turbulence tile, rendered once and
 * cached by the browser; it shifts in steps (8 fps) on desktop and stays still
 * on touch devices and for reduced motion.
 */
const NOISE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0.08 0 0 0 0 0.11 0 0 0 0 0.17 0 0 0 1.4 -0.2"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>`,
  );

export function Grain() {
  return (
    <div aria-hidden="true" className="grain pointer-events-none fixed -inset-[110px] z-[85] opacity-[0.03]" style={{ backgroundImage: `url("${NOISE}")` }} />
  );
}
