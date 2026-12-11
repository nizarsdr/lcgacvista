"use client";

import { useState } from "react";
import { DrawOnView } from "@/components/motion/DrawOnView";
import type { Dictionary } from "@/content/dictionaries/en";
import type { Level, Plan } from "@/lib/floorplan";

const PX = 26; // px per metre in the drawing
const PAD = 80;

/**
 * Schematic plan that draws itself: outer walls, then rooms one by one, then
 * labels. The top edge is the window side; the north arrow is rotated to the
 * listing's orientation. Multi-level plans get a level switch.
 */
export function FloorPlan({ plan, orientation, t, facing }: { plan: Plan; orientation: number; t: Dictionary["property"]["plan"]; facing: string }) {
  const levels = plan.kind === "rooms" ? plan.levels : [];
  const [idx, setIdx] = useState(0);

  return (
    <div>
      {levels.length > 1 && (
        <div role="group" aria-label={t.levels.main} className="seg mb-6">
          {levels.map((l, i) => (
            <button
              key={l.id}
              type="button"
              aria-pressed={i === idx}
              onClick={() => setIdx(i)}
            >
              {t.levels[l.id]}
            </button>
          ))}
        </div>
      )}
      {plan.kind === "plot" ? (
        <PlotDrawing plan={plan} orientation={orientation} t={t} facing={facing} />
      ) : (
        levels.map((l, i) => (i === idx ? <LevelDrawing key={l.id} level={l} orientation={orientation} t={t} facing={facing} /> : null))
      )}
      <p className="mt-4 text-small text-muted">{t.note}</p>
    </div>
  );
}

function frame(w: number, d: number, extraTop: number) {
  const W = w * PX + PAD * 2;
  const H = (d + extraTop) * PX + PAD * 2;
  return { W, H, ox: PAD, oy: PAD + extraTop * PX };
}

function North({ x, y, orientation, label }: { x: number; y: number; orientation: number; label: string }) {
  // The top of the plan faces `orientation`, so north sits at -orientation.
  return (
    <g transform={`translate(${x} ${y})`} className="draw-fade" style={{ ["--d" as string]: "1400ms" }}>
      <circle r="26" fill="none" stroke="var(--color-rule-strong)" strokeWidth="1.5" />
      <g transform={`rotate(${-orientation})`}>
        <path d="M0 -22 L6 6 L0 2 L-6 6 Z" fill="currentColor" />
      </g>
      <text y="44" textAnchor="middle" fontSize="16" className="font-mono">{label}</text>
    </g>
  );
}

/** Caption row under a drawing: window side on one end, a true 5 m scale bar on the other. */
function Caption({ facing, scaleLabel, width }: { facing: string; scaleLabel: string; width: string }) {
  return (
    <div className="draw-fade mt-3 flex items-center justify-between gap-6 text-small" style={{ ["--d" as string]: "1400ms" }}>
      <span className="label text-muted">{facing}</span>
      <span className="flex shrink-0 items-center gap-2 [direction:ltr]" aria-hidden="true">
        <span className="relative block h-2 border-x border-navy" style={{ width }}>
          <span className="absolute inset-x-0 top-1/2 h-px bg-navy" />
          <span className="absolute inset-y-[2px] start-0 w-1/2 bg-navy" />
        </span>
        <span className="mono">{scaleLabel}</span>
      </span>
    </div>
  );
}

function LevelDrawing({ level, orientation, t, facing }: { level: Level; orientation: number; t: Dictionary["property"]["plan"]; facing: string }) {
  const extraTop = Math.max(0, ...level.rooms.map((r) => -r.y));
  const { W, H, ox, oy } = frame(level.w, level.d, extraTop);
  const rooms = level.rooms;
  return (
    <DrawOnView className="[container-type:inline-size]">
      {/* never drawn above 1:1: keeps pathLength drawing exact */}
      <div className="relative" style={{ maxWidth: W }}>
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full text-navy [direction:ltr]" role="img" aria-label={`${t.levels[level.id]}. ${facing}.`}>
          <rect className="draw" pathLength={1} x={ox} y={oy} width={level.w * PX} height={level.d * PX} fill="none" stroke="currentColor" strokeWidth="3.5" />
          {/* glazing along the window side */}
          <line className="draw" pathLength={1} style={{ ["--d" as string]: "500ms" }} x1={ox} x2={ox + level.w * PX} y1={oy + 6} y2={oy + 6} stroke="var(--color-steel)" strokeWidth="2.5" />
          {rooms.map((r, i) => {
            const outside = r.y < 0 || r.key === "garden";
            return (
              <rect
                key={i}
                className={outside ? "draw-fade" : "draw"}
                pathLength={1}
                style={{ ["--d" as string]: `${300 + i * 70}ms` }}
                x={ox + r.x * PX}
                y={oy + r.y * PX}
                width={r.w * PX}
                height={r.h * PX}
                fill={r.key === "core" ? "var(--color-rule)" : "none"}
                stroke={outside ? "var(--color-rule-strong)" : "currentColor"}
                strokeWidth={outside ? 1.5 : 1.25}
                strokeDasharray={outside ? "6 6" : undefined}
              />
            );
          })}
          <North x={W - 44} y={40} orientation={orientation} label={t.north} />
        </svg>
        {/* room labels in HTML, positioned on the drawing (physical: plans do not mirror) */}
        <div className="pointer-events-none absolute inset-0 [direction:ltr]" aria-hidden="true">
          {rooms.map((r, i) => {
            if (r.key === "core" || r.w < 1.8 || r.h < 1.2) return null;
            const outside = r.y < 0 || r.key === "garden";
            const narrow = r.w / level.w < 0.1;
            const name = t.rooms[r.key] + (r.n && (r.key === "bedroom" || r.key === "primary") ? ` ${r.n}` : "");
            return (
              <span
                key={i}
                className={`draw-fade absolute -translate-x-1/2 -translate-y-1/2 text-center leading-tight ${narrow ? "max-md:hidden" : ""}`}
                style={{ left: `${((ox + (r.x + r.w / 2) * PX) / W) * 100}%`, top: `${((oy + (r.y + r.h / 2) * PX) / H) * 100}%`, ["--d" as string]: `${700 + i * 70}ms` }}
              >
                <span className={`block whitespace-nowrap text-[0.625rem] md:text-[0.75rem] ${outside ? "text-muted" : ""}`}>{name}</span>
                {!outside && r.key !== "hall" && (
                  <span className="mono block text-[0.625rem] text-muted max-sm:hidden">{Math.round(r.w * r.h)} m²</span>
                )}
              </span>
            );
          })}
        </div>
      </div>
      <Caption facing={facing} scaleLabel={t.scale.replace("{n}", "5")} width={`calc(min(100cqw, ${W}px) * ${((5 * PX) / W).toFixed(4)})`} />
    </DrawOnView>
  );
}

function PlotDrawing({ plan, orientation, t, facing }: { plan: Extract<Plan, { kind: "plot" }>; orientation: number; t: Dictionary["property"]["plan"]; facing: string }) {
  const k = 0.55; // plots are large: draw at a smaller scale
  const w = plan.w * PX * k;
  const d = plan.d * PX * k;
  const s = plan.setback * PX * k;
  const W = w + PAD * 2;
  const H = d + PAD * 2;
  const ox = PAD;
  const oy = PAD;
  return (
    <DrawOnView>
      <div className="relative" style={{ maxWidth: W }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full text-navy [direction:ltr]" role="img" aria-label={`${t.plotEnvelope}. ${facing}.`}>
        <rect className="draw" pathLength={1} x={ox} y={oy} width={w} height={d} fill="none" stroke="currentColor" strokeWidth="3" />
        <rect className="draw-fade" style={{ ["--d" as string]: "500ms" }} x={ox + s} y={oy + s} width={w - 2 * s} height={d - 2 * s} fill="none" stroke="var(--color-navy-2)" strokeWidth="1.5" strokeDasharray="8 8" />
        <g className="draw-fade" style={{ ["--d" as string]: "1000ms" }}>
          {/* dimension lines; their figures are HTML below */}
          <path d={`M${ox} ${oy + d + 22} H${ox + w} M${ox} ${oy + d + 14} V${oy + d + 30} M${ox + w} ${oy + d + 14} V${oy + d + 30}`} stroke="currentColor" fill="none" strokeWidth="1.5" />
          <path d={`M${ox - 22} ${oy} V${oy + d} M${ox - 30} ${oy} H${ox - 14} M${ox - 30} ${oy + d} H${ox - 14}`} stroke="currentColor" fill="none" strokeWidth="1.5" />
        </g>
        <North x={W - 44} y={40} orientation={orientation} label={t.north} />
      </svg>
      <div className="draw-fade pointer-events-none absolute inset-0 [direction:ltr]" style={{ ["--d" as string]: "1000ms" }} aria-hidden="true">
        <span className="absolute -translate-x-1/2 -translate-y-1/2 text-center" style={{ left: "50%", top: `${((oy + d / 2) / H) * 100}%` }}>
          <span className="block text-small">{t.plotEnvelope}</span>
          <span className="mono block text-muted">{t.setback.replace("{n}", String(plan.setback))}</span>
        </span>
        <span className="mono absolute -translate-x-1/2 bg-mist px-1" style={{ left: "50%", top: `${((oy + d + 26) / H) * 100}%` }}>{plan.w.toFixed(1)} m</span>
        <span className="mono absolute -translate-x-1/2 -translate-y-1/2 -rotate-90 whitespace-nowrap bg-mist px-1" style={{ left: `${((ox - 22) / W) * 100}%`, top: `${((oy + d / 2) / H) * 100}%` }}>{plan.d.toFixed(1)} m</span>
      </div>
      </div>
      <p className="mt-3 label text-muted">{facing}</p>
    </DrawOnView>
  );
}
