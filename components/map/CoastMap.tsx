import { DrawOnView } from "@/components/motion/DrawOnView";
import { coastline } from "@/content/coast";
import { project, projectedHeight, UAE_BOUNDS, type Bounds } from "@/lib/geo";

export type MapPin = { id: string; coords: readonly [number, number]; label?: string; kind: "primary" | "listing" | "landmark" };

/* Drawn in a large coordinate space and never shown above 1:1 (see
   max-width), so pathLength-based drawing stays exact. */
const W = 1600;

const inside = ([lat, lon]: readonly [number, number], b: Bounds) => lat >= b.south && lat <= b.north && lon >= b.west && lon <= b.east;

/**
 * Monochrome schematic of the UAE coast. The coastline draws itself; pins and
 * labels fade in; the primary pin gets a leader line towards open water.
 * Labels are HTML (positioned in %), so they stay legible at any width.
 * Shared by the property page and (Stage 5) the communities and Index maps.
 */
export function CoastMap({ pins, label, sea, bounds = UAE_BOUNDS }: { pins: MapPin[]; label: string; sea?: string; bounds?: Bounds }) {
  const H = projectedHeight(W, bounds);
  const P = (c: readonly [number, number]) => project(c, W, bounds);
  const pct = (c: readonly [number, number]) => {
    const [x, y] = P(c);
    return { left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` };
  };
  const d = coastline.map((c, i) => `${i ? "L" : "M"}${P(c).map((v) => v.toFixed(1)).join(" ")}`).join(" ");
  const visible = pins.filter((p) => inside(p.coords, bounds));
  const primary = visible.find((p) => p.kind === "primary");

  // Graticule: every 0.1° on a zoomed view, every degree on the full coast.
  const stepDeg = bounds.east - bounds.west < 2 ? 0.2 : 1;
  const lons: number[] = [];
  const lats: number[] = [];
  for (let v = Math.ceil(bounds.west / stepDeg) * stepDeg; v < bounds.east; v += stepDeg) lons.push(Math.round(v * 10) / 10);
  for (let v = Math.ceil(bounds.south / stepDeg) * stepDeg; v < bounds.north; v += stepDeg) lats.push(Math.round(v * 10) / 10);

  // Leader: up and towards the sea (north-west), kept inside the frame.
  const lead = primary ? (() => {
    const [x, y] = P(primary.coords);
    const ex = Math.max(W * 0.08, x - W * 0.16);
    const ey = Math.max(H * 0.12, y - H * 0.26);
    return { x, y, ex, ey, kx: ex - W * 0.06 };
  })() : null;

  return (
    <DrawOnView as="figure" className="relative mx-auto" >
      <div className="relative" style={{ maxWidth: W }}>
        <svg viewBox={`0 0 ${W} ${H.toFixed(0)}`} className="block h-auto w-full text-navy [direction:ltr]" role="img" aria-label={label}>
          <g stroke="var(--color-rule)" className="draw-fade" vectorEffect="non-scaling-stroke">
            {lons.map((lon) => {
              const [x] = P([bounds.south, lon]);
              return <line key={lon} x1={x} x2={x} y1="0" y2={H} strokeDasharray="3 9" vectorEffect="non-scaling-stroke" />;
            })}
            {lats.map((lat) => {
              const [, y] = P([lat, bounds.west]);
              return <line key={lat} x1="0" x2={W} y1={y} y2={y} strokeDasharray="3 9" vectorEffect="non-scaling-stroke" />;
            })}
          </g>
          <rect x="0.5" y="0.5" width={W - 1} height={H - 1} fill="none" stroke="var(--color-rule-strong)" vectorEffect="non-scaling-stroke" />
          <path className="draw" pathLength={1} d={d} fill="none" stroke="currentColor" strokeWidth="2" style={{ transitionDuration: "2200ms" }} />

          {visible.filter((p) => p.kind === "listing").map((p, i) => {
            const [x, y] = P(p.coords);
            return <circle key={p.id} cx={x} cy={y} r="5" fill="var(--color-navy-2)" className="draw-fade" style={{ ["--d" as string]: `${1300 + i * 60}ms` }} />;
          })}
          {visible.filter((p) => p.kind === "landmark").map((p, i) => {
            const [x, y] = P(p.coords);
            return (
              <path key={p.id} d={`M${x - 9} ${y}H${x + 9}M${x} ${y - 9}V${y + 9}`} stroke="currentColor" strokeWidth="1.5" className="draw-fade" style={{ ["--d" as string]: `${1400 + i * 60}ms` }} />
            );
          })}
          {lead && (
            <g>
              <circle cx={lead.x} cy={lead.y} r="9" fill="var(--color-navy)" className="draw-fade" style={{ ["--d" as string]: "1600ms" }} />
              <circle cx={lead.x} cy={lead.y} r="20" fill="none" stroke="currentColor" strokeWidth="1.5" className="draw-fade" style={{ ["--d" as string]: "1700ms" }} />
              <path className="draw" pathLength={1} style={{ ["--d" as string]: "1800ms" }} d={`M${lead.x - 14} ${lead.y - 14} L${lead.ex} ${lead.ey} H${lead.kx}`} fill="none" stroke="currentColor" strokeWidth="1.5" />
            </g>
          )}
        </svg>

        {/* HTML labels (physical positions: a map does not mirror) */}
        <div className="pointer-events-none absolute inset-0 [direction:ltr]" aria-hidden="true">
          {sea && (
            <span className="label draw-fade absolute text-muted" style={{ left: "4%", top: "6%", ["--d" as string]: "900ms" }}>
              {sea}
            </span>
          )}
          {lons.map((lon) => (
            <span key={lon} className="mono draw-fade absolute bottom-1 ps-1 text-[0.625rem] text-muted" style={{ left: `${(P([bounds.south, lon])[0] / W) * 100}%` }}>
              {lon.toFixed(stepDeg < 1 ? 1 : 0)}° E
            </span>
          ))}
          {lats.map((lat) => (
            <span key={lat} className="mono draw-fade absolute start-1 -translate-y-full text-[0.625rem] text-muted" style={{ top: `${(P([lat, bounds.west])[1] / H) * 100}%` }}>
              {lat.toFixed(stepDeg < 1 ? 1 : 0)}° N
            </span>
          ))}
          {visible.filter((p) => p.kind === "landmark" && p.label).map((p, i) => (
            <span key={p.id} className="mono draw-fade absolute ms-2.5 -translate-y-1/2 bg-mist px-1 text-[0.6875rem]" style={{ ...pct(p.coords), ["--d" as string]: `${1500 + i * 60}ms` }}>
              {p.label}
            </span>
          ))}
          {lead && primary?.label && (
            <span
              className="mono draw-fade absolute -translate-y-[130%] whitespace-nowrap text-[0.75rem]"
              style={{ left: `${(lead.kx / W) * 100}%`, top: `${(lead.ey / H) * 100}%`, ["--d" as string]: "2200ms" }}
            >
              {primary.label}
            </span>
          )}
        </div>
      </div>
    </DrawOnView>
  );
}
