import { DrawOnView } from "@/components/motion/DrawOnView";
import type { Dictionary } from "@/content/dictionaries/en";
import type { Property } from "@/lib/types";

const VB_W = 520;
const VB_H = 520;
const TOP = 40;
const GROUND = 470;

/**
 * Schematic elevation of the building with the unit's floor in steel. Floor
 * lines grow outwards from the core, bottom to top, when the drawing enters
 * the viewport. Villas get a two-storey section at a closer scale.
 */
export function CrossSection({ p, t }: { p: Property; t: Dictionary["property"]["section"] }) {
  const floors = p.floors ?? 2;
  const height = p.buildingHeight ?? floors * 4.5;
  const fh = height / floors;
  const unitFloor = p.floor ?? 1;
  const unitElev = (unitFloor - (p.floor ? 0 : 1)) * fh;

  // Scale: tall towers fill the drawing; a villa is shown much closer.
  const scale = (GROUND - TOP) / Math.max(height * 1.08, 40);
  const bw = p.floor ? Math.min(150, 60 + height * 0.25) : 220;
  const bx = 190 - bw / 2 + (p.floor ? 0 : 60);
  const y = (m: number) => GROUND - m * scale;
  const top = y(height);
  const setback = height > 200 ? bw * 0.18 : 0; // crown setback on the tall towers

  const step = height > 150 ? 50 : height > 60 ? 20 : 5;
  const ticks: number[] = [];
  for (let m = 0; m <= height; m += step) ticks.push(m);

  const bandTop = y(unitElev + fh);
  const bandBottom = y(unitElev);
  const delayPer = Math.min(18, 1100 / floors);

  return (
    <DrawOnView as="figure" className="relative">
      <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="block h-auto w-full text-navy [direction:ltr]" style={{ maxWidth: VB_W }} role="img" aria-labelledby={`xs-${p.ref}`}>
        <title id={`xs-${p.ref}`}>
          {`${t.unit}: ${unitFloor} / ${floors}. ${t.storeys.replace("{n}", String(floors))}, ${t.height.replace("{n}", String(Math.round(height)))}.`}
        </title>

        {/* ground */}
        <line className="draw" pathLength={1} x1="0" x2={VB_W} y1={GROUND} y2={GROUND} stroke="currentColor" />

        {/* outline */}
        <path
          className="draw"
          pathLength={1}
          style={{ ["--d" as string]: "150ms" }}
          d={`M${bx} ${GROUND} V${top + setback * 1.6} H${bx + setback} V${top} H${bx + bw - setback} V${top + setback * 1.6} H${bx + bw} V${GROUND}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />

        {/* unit band */}
        <rect
          className="draw-fade"
          style={{ ["--d" as string]: `${Math.round(900 + delayPer * floors * 0.3)}ms` }}
          x={bx}
          y={bandTop}
          width={bw}
          height={Math.max(2, bandBottom - bandTop)}
          fill="var(--color-steel)"
        />

        {/* leader to the label */}
        <g className="draw-fade" style={{ ["--d" as string]: `${Math.round(1100 + delayPer * floors * 0.3)}ms` }}>
          <line x1={bx + bw} x2={bx + bw + 40} y1={(bandTop + bandBottom) / 2} y2={(bandTop + bandBottom) / 2} stroke="currentColor" vectorEffect="non-scaling-stroke" />
          <line x1={bx + bw + 40} x2={VB_W} y1={(bandTop + bandBottom) / 2} y2={(bandTop + bandBottom) / 2} stroke="currentColor" vectorEffect="non-scaling-stroke" />
          <text x={VB_W} y={(bandTop + bandBottom) / 2 - 10} textAnchor="end" fontSize="16">
            {t.unit}
          </text>
        </g>
      </svg>
      <figcaption className="mt-4 text-small text-muted">{t.note}</figcaption>
    </DrawOnView>
  );
}
