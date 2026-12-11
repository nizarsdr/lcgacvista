"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Dictionary } from "@/content/dictionaries/en";
import { bearingToPoint8, pad } from "@/lib/format";
import { angleDiff, inRange, sunAt } from "@/lib/geo";
import type { Outlook, ViewKey } from "@/lib/types";

type T = Dictionary["property"]["view"];

/* ---------- colour ---------- */

type RGB = [number, number, number];
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const css = (c: RGB, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

/** Sky stops by hour: zenith and horizon. Cool, desaturated: navy to mist. */
const SKY: [number, string, string][] = [
  [4.5, "#0d1320", "#1c2738"],
  [5.5, "#1a2536", "#56667c"],
  [6.3, "#44546a", "#a9b6c4"],
  [8, "#8fa2b8", "#d5dde5"],
  [12, "#a9bccf", "#e8edf2"],
  [16, "#9cb0c5", "#dfe5eb"],
  [17.8, "#5d7088", "#c3ccd5"],
  [18.5, "#2a3f5a", "#8d9db0"],
  [19.3, "#18222f", "#3e4d61"],
  [20.5, "#0d1320", "#1a2434"],
];
function sky(hour: number): { top: RGB; horizon: RGB } {
  let i = 0;
  while (i < SKY.length - 2 && hour > SKY[i + 1]![0]) i++;
  const [h0, t0, z0] = SKY[i]!;
  const [h1, t1, z1] = SKY[i + 1]!;
  const t = Math.min(1, Math.max(0, (hour - h0) / (h1 - h0)));
  return { top: mix(hex(t0), hex(t1), t), horizon: mix(hex(z0), hex(z1), t) };
}

/* ---------- deterministic noise ---------- */

function hash(n: number, seed: number) {
  let x = Math.imul(n ^ seed, 2654435761) ^ (n << 13);
  x = Math.imul(x ^ (x >>> 16), 2246822507);
  x = Math.imul(x ^ (x >>> 13), 3266489909);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}
const seedOf = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7);

const SLOT = 1.6; // degrees per building slot
const slotPxOf = (fov: number, W: number) => (SLOT / fov) * W;

/* ---------- component ---------- */

export function ViewSimulator({
  refCode,
  orientation,
  elevation,
  outlook,
  t,
  compass,
  views,
}: {
  refCode: string;
  orientation: number;
  elevation: number;
  outlook: Outlook;
  t: T;
  compass: Dictionary["compass"];
  views: Record<ViewKey, string>;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const [hour, setHour] = useState(7.5);
  const [bearing, setBearing] = useState(orientation);
  const [playing, setPlaying] = useState(false);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const seed = useMemo(() => seedOf(refCode), [refCode]);
  const fov = size.w && size.w < 640 ? 64 : 84;

  // Size the canvas to its box (device pixels, capped at 2x).
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      if (!e) return;
      const w = Math.round(e.contentRect.width);
      setSize({ w, h: Math.round(Math.max(220, Math.min(w * 0.46, 560))) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const draw = useCallback(() => {
    const c = canvas.current;
    if (!c || !size.w) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (c.width !== size.w * dpr) {
      c.width = size.w * dpr;
      c.height = size.h * dpr;
    }
    const g = c.getContext("2d");
    if (!g) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const W = size.w;
    const H = size.h;
    const hy = Math.round(H * 0.6); // horizon
    const s = sky(hour);
    const sun = sunAt(hour);
    const day = Math.max(0, Math.min(1, (sun.altitude + 6) / 30)); // 0 night … 1 full day

    // Sky
    const grd = g.createLinearGradient(0, 0, 0, hy);
    grd.addColorStop(0, css(s.top));
    grd.addColorStop(1, css(s.horizon));
    g.fillStyle = grd;
    g.fillRect(0, 0, W, hy);

    const bAt = (x: number) => bearing + (x / W - 0.5) * fov;
    const xAt = (b: number) => W / 2 + (angleDiff(b, bearing) / fov) * W;

    // Sun disc (drawn before the skyline so buildings pass in front)
    const sunX = xAt(sun.azimuth);
    const sunY = hy - (sun.altitude / 38) * hy;
    const sunVisible = sun.altitude > -1 && Math.abs(angleDiff(sun.azimuth, bearing)) < fov / 2 + 4;
    if (sunVisible) {
      g.fillStyle = css(mix(hex("#ffffff"), s.horizon, 0.15 + (1 - day) * 0.3));
      g.beginPath();
      g.arc(sunX, sunY, 7, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = css(hex("#ffffff"), 0.35);
      g.beginPath();
      g.arc(sunX, sunY, 14, 0, Math.PI * 2);
      g.stroke();
    }

    const building = mix(hex("#0b111b"), hex("#3a4a5e"), day);
    const far = mix(building, s.horizon, 0.55);
    const ridge = mix(building, s.horizon, 0.7);
    const water0 = mix(s.horizon, hex("#141c2b"), 0.25);
    const water1 = mix(s.top, hex("#0b111b"), 0.45);

    // Below the horizon: land, with the water reaching towards the viewer in
    // the sea sector. The shoreline tapers to the horizon at the sector edges,
    // so open water reads in perspective rather than as a cut-out.
    const below = H - hy;
    const reach = below * (1 - outlook.density * 0.72);
    const seaDepth = (b: number) => {
      if (!outlook.sea || !inRange(b, outlook.sea)) return 0;
      const [a0, a1] = outlook.sea;
      const span = (a1 - a0 + 360) % 360 || 360;
      const u = ((((b - a0) % 360) + 360) % 360) / span;
      return reach * Math.pow(Math.sin(Math.PI * u), 0.45) + 1;
    };
    const haze = mix(building, s.horizon, 0.5);
    const lg = g.createLinearGradient(0, hy, 0, H);
    lg.addColorStop(0, css(haze));
    lg.addColorStop(1, css(mix(building, s.horizon, 0.08)));
    g.fillStyle = lg;
    g.fillRect(0, hy, W, below);
    const wg = g.createLinearGradient(0, hy, 0, H);
    wg.addColorStop(0, css(water0));
    wg.addColorStop(1, css(water1));
    g.fillStyle = wg;
    const depthAt: number[] = [];
    for (let x = 0; x < W; x += 2) {
      const dep = seaDepth(bAt(x));
      depthAt.push(dep);
      if (dep > 0) g.fillRect(x, hy, 2, dep);
    }
    // Shoreline hairline
    g.fillStyle = css(mix(s.horizon, hex("#ffffff"), 0.2), 0.5);
    for (let x = 0; x < W; x += 2) {
      const dep = depthAt[x / 2]!;
      if (dep > 1 && dep < below) g.fillRect(x, hy + dep, 2, 1);
    }
    // Rooftops seen from above, smaller towards the horizon
    if (elevation > 20) {
      const rows = 16;
      for (let r = 0; r < rows; r++) {
        const t0 = Math.pow(r / rows, 1.7);
        const t1 = Math.pow((r + 1) / rows, 1.7);
        const y0 = hy + below * t0;
        const rh = Math.max(1, below * (t1 - t0) * 0.62);
        const cw = slotPxOf(fov, W) * (0.5 + t1 * 3);
        const offset = (hash(r, seed + 11) * cw) | 0;
        for (let x = -offset, c = 0; x < W; x += cw, c++) {
          const col = Math.min(depthAt.length - 1, Math.max(0, Math.round(x / 2)));
          if (y0 < hy + (depthAt[col] ?? 0) + 1) continue;
          if (hash(r * 131 + c, seed + 12) > 0.55 + outlook.density * 0.35) continue;
          g.fillStyle = css(mix(building, s.horizon, 0.1 + hash(r * 77 + c, seed + 13) * 0.35 * (1 - t1)));
          g.fillRect(x, y0, cw * (0.45 + hash(c * 13 + r, seed + 14) * 0.4), rh);
        }
      }
    }

    // Mountains: a smooth ridge on the horizon
    if (outlook.mountains) {
      g.fillStyle = css(ridge);
      g.beginPath();
      g.moveTo(0, hy);
      for (let x = 0; x <= W; x += 3) {
        const b = bAt(x);
        let h = 0;
        if (inRange(b, outlook.mountains)) {
          const [a0, a1] = outlook.mountains;
          const span = (a1 - a0 + 360) % 360;
          const u = ((b - a0 + 360) % 360) / span;
          h = Math.sin(Math.PI * u) * (0.12 + 0.05 * Math.sin(b * 0.21) + 0.03 * Math.sin(b * 0.77)) * hy;
        }
        g.lineTo(x, hy - h);
      }
      g.lineTo(W, hy);
      g.fill();
    }

    // Distant skyline on the horizon
    const slotPx = (SLOT / fov) * W;
    const first = Math.floor(bAt(0) / SLOT) - 1;
    const last = Math.ceil(bAt(W) / SLOT) + 1;
    if (outlook.far) {
      g.fillStyle = css(far);
      for (let k = first; k <= last; k++) {
        const b = k * SLOT;
        if (!inRange(b, outlook.far) || hash(k, seed + 3) > 0.75) continue;
        const h = (0.02 + hash(k, seed + 5) ** 2 * 0.09) * hy;
        g.fillRect(xAt(b), hy - h, slotPx * 0.7, h);
      }
    }

    // Foreground buildings: denser, taller when the unit is lower
    const lowness = Math.max(0.3, Math.min(1.25, 1.3 - elevation / 260));
    const lights = 1 - day;
    for (let k = first; k <= last; k++) {
      const b = k * SLOT;
      const wb = ((b % 360) + 360) % 360;
      if (inRange(wb, outlook.sea)) continue;
      if (hash(k, seed) > outlook.density) continue;
      const hTop = (0.04 + hash(k, seed + 1) ** 2.2 * 0.42) * hy * lowness;
      const base = (0.25 + hash(k, seed + 2) * 0.5) * below * (1 - Math.min(1, elevation / 400));
      const x = xAt(b);
      const w = slotPx * (0.55 + hash(k, seed + 4) * 0.35);
      const shade = mix(building, s.horizon, hash(k, seed + 6) * 0.18);
      g.fillStyle = css(shade);
      g.fillRect(x, hy - hTop, w, hTop + base);
      // Lit windows after dusk
      if (lights > 0.25) {
        g.fillStyle = css(hex("#dfe5eb"), 0.55 * lights);
        for (let wy = hy - hTop + 4; wy < hy + base - 2; wy += 6) {
          for (let wx = x + 2; wx < x + w - 2; wx += 4) {
            if (hash((k * 977 + wy * 13 + wx) | 0, seed + 9) < 0.16 * lights) g.fillRect(wx, wy, 2, 2);
          }
        }
      }
    }

    // Sun on the water
    if (sunVisible && sun.altitude > 0 && inRange(sun.azimuth, outlook.sea)) {
      g.strokeStyle = css(hex("#ffffff"), 0.35 + 0.25 * (1 - day));
      for (let i = 0; i < 14; i++) {
        const y = hy + 4 + i * i * 0.9;
        if (y > H) break;
        const half = 3 + i * 1.6;
        g.beginPath();
        g.moveTo(sunX - half, y + 0.5);
        g.lineTo(sunX + half, y + 0.5);
        g.stroke();
      }
    }

    // Horizon hairline
    g.fillStyle = css(mix(s.horizon, hex("#ffffff"), 0.3), 0.6);
    g.fillRect(0, hy, W, 1);

    // Compass scale along the top
    const ink = day > 0.5 ? hex("#141c2b") : hex("#f4f6f8");
    g.fillStyle = css(ink, 0.8);
    g.font = `10px ${getComputedStyle(c).getPropertyValue("--font-mono-src") || "monospace"}, monospace`;
    g.textAlign = "center";
    const t0 = Math.floor(bAt(0) / 5) * 5;
    for (let b = t0; b <= bAt(W) + 5; b += 5) {
      const x = xAt(b);
      const major = b % 30 === 0;
      g.fillRect(Math.round(x), 0, 1, major ? 12 : b % 15 === 0 ? 8 : 5);
      if (major) g.fillText(pad(((b % 360) + 360) % 360, 3), x, 25);
    }
    // centre marker
    g.fillRect(Math.round(W / 2), 0, 1, 34);
  }, [size, hour, bearing, fov, outlook, seed, elevation]);

  useEffect(() => {
    const id = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(id);
  }, [draw]);

  // "Run the day": sweep the clock to dusk, then stop.
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      let done = false;
      setHour((h) => {
        const next = h + dt * 1.25;
        if (next >= 20.5) {
          done = true;
          return 20.5;
        }
        return next;
      });
      if (done) setPlaying(false);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const timeText = `${pad(Math.floor(hour))}:${pad(Math.floor((hour % 1) * 60 / 15) * 15)}`;
  const b360 = Math.round(((bearing % 360) + 360) % 360);
  const dirName = compass[bearingToPoint8(b360)];
  const sun = sunAt(hour);
  const marks = outlook.marks
    .map((m) => ({ ...m, off: angleDiff(m.bearing, bearing) }))
    .filter((m) => Math.abs(m.off) < fov / 2 - 2);

  return (
    <div>
      <div ref={wrap} className="relative overflow-hidden bg-navy" style={{ height: size.h || undefined, minHeight: 220 }}>
        <canvas
          ref={canvas}
          role="img"
          aria-label={t.canvas.replace("{dir}", dirName).replace("{time}", timeText)}
          className="block h-full w-full"
          style={{ width: size.w || "100%", height: size.h || "100%" }}
        />
        {/* named views, placed by bearing (a panorama is physical, so `left` is used in both directions) */}
        {marks.map((m) => (
          <div key={m.view} className="pointer-events-none absolute top-[2.75rem] flex flex-col items-center" style={{ left: `${50 + (m.off / fov) * 100}%`, transform: "translateX(-50%)" }}>
            <span className="label whitespace-nowrap bg-mist/85 px-1.5 py-0.5 text-navy">{views[m.view]}</span>
            <span className="h-10 w-px bg-mist/70" />
          </div>
        ))}
      </div>

      {/* controls */}
      <div className="mt-6 grid grid-cols-1 items-center gap-x-[var(--gutter)] gap-y-6 md:grid-cols-12">
        <div className="md:col-span-6">
          <div className="flex items-baseline justify-between">
            <label htmlFor={`time-${refCode}`} className="label text-muted">{t.time}</label>
            <span className="mono text-lead" lang="en">{timeText}</span>
          </div>
          <input
            id={`time-${refCode}`}
            type="range"
            min={4.5}
            max={20.5}
            step={0.25}
            value={hour}
            onChange={(e) => {
              setPlaying(false);
              setHour(Number(e.target.value));
            }}
            aria-valuetext={timeText}
            className="range-line mt-2 [direction:ltr]"
          />
          <div className="mono mt-1 flex justify-between text-muted [direction:ltr]" aria-hidden="true">
            <span>05:00</span><span>12:00</span><span>20:00</span>
          </div>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
            <button type="button" className="label link-wipe" onClick={() => { if (hour >= 20.4) setHour(4.5); setPlaying((p) => !p); }} aria-pressed={playing}>
              {playing ? t.pause : t.play}
            </button>
            <button type="button" className="label link-wipe" onClick={() => setBearing(orientation)}>
              {t.reset}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-6 md:col-span-6 md:justify-end">
          <Dial bearing={bearing} setBearing={setBearing} orientation={orientation} fov={fov} label={t.dial} cardinals={t.cardinals} valueText={`${b360}° ${dirName}`} />
          <dl className="grid min-w-[9.5rem] gap-3 text-small">
            <div>
              <dt className="label text-muted">{t.bearing}</dt>
              <dd className="mono mt-1"><bdi lang="en">{pad(b360, 3)}°</bdi> <span className="font-sans text-muted">{dirName}</span></dd>
            </div>
            <div>
              <dt className="label text-muted">{t.sun}</dt>
              <dd className="mono mt-1">
                {sun.altitude > 0 ? (
                  <bdi lang="en">{pad(Math.round(sun.azimuth), 3)}° / {pad(Math.round(sun.altitude))}°</bdi>
                ) : (
                  <span className="font-sans">{t.belowHorizon}</span>
                )}
              </dd>
            </div>
          </dl>
        </div>
      </div>
      <p className="mt-6 text-small text-muted">{t.note}</p>
    </div>
  );
}

/* ---------- compass dial ---------- */

function Dial({
  bearing,
  setBearing,
  orientation,
  fov,
  label,
  cardinals,
  valueText,
}: {
  bearing: number;
  setBearing: (b: number | ((b: number) => number)) => void;
  orientation: number;
  fov: number;
  label: string;
  cardinals: T["cardinals"];
  valueText: string;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);
  const R = 52;

  const fromPointer = (e: React.PointerEvent) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const x = e.clientX - (r.left + r.width / 2);
    const y = e.clientY - (r.top + r.height / 2);
    const deg = (Math.atan2(x, -y) * 180) / Math.PI;
    setBearing(Math.round((deg + 360) % 360));
  };

  const onKey = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 15 : 5;
    const k: Record<string, number> = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: 45, PageDown: -45 };
    if (e.key in k) {
      e.preventDefault();
      setBearing((b) => (b + k[e.key]! + 360) % 360);
    }
    if (e.key === "Home") {
      e.preventDefault();
      setBearing(orientation);
    }
  };

  const wedge = (() => {
    const a0 = ((bearing - fov / 2) * Math.PI) / 180;
    const a1 = ((bearing + fov / 2) * Math.PI) / 180;
    const r = R - 8;
    return `M0 0 L${Math.sin(a0) * r} ${-Math.cos(a0) * r} A${r} ${r} 0 0 1 ${Math.sin(a1) * r} ${-Math.cos(a1) * r} Z`;
  })();

  return (
    <svg
      ref={ref}
      viewBox="-64 -64 128 128"
      className="h-32 w-32 shrink-0 cursor-grab touch-none text-navy [direction:ltr] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy active:cursor-grabbing"
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={359}
      aria-valuenow={Math.round(((bearing % 360) + 360) % 360)}
      aria-valuetext={valueText}
      onKeyDown={onKey}
      onPointerDown={(e) => {
        dragging.current = true;
        (e.currentTarget as Element).setPointerCapture(e.pointerId);
        fromPointer(e);
      }}
      onPointerMove={(e) => dragging.current && fromPointer(e)}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
    >
      <circle r={R} fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke" />
      {Array.from({ length: 72 }, (_, i) => {
        const a = (i * 5 * Math.PI) / 180;
        const l = i % 18 === 0 ? 8 : i % 2 === 0 ? 4 : 2;
        return <line key={i} x1={Math.sin(a) * R} y1={-Math.cos(a) * R} x2={Math.sin(a) * (R - l)} y2={-Math.cos(a) * (R - l)} stroke="currentColor" strokeOpacity={i % 18 === 0 ? 1 : 0.5} vectorEffect="non-scaling-stroke" />;
      })}
      {(["N", "E", "S", "W"] as const).map((k, i) => {
        const a = (i * 90 * Math.PI) / 180;
        return (
          <text key={k} x={Math.sin(a) * (R + 8)} y={-Math.cos(a) * (R + 8) + 3.5} textAnchor="middle" fontSize="9" className="fill-navy">
            {cardinals[k]}
          </text>
        );
      })}
      <path d={wedge} fill="var(--color-steel)" fillOpacity="0.35" />
      {/* the listing's main windows */}
      <g transform={`rotate(${orientation})`}>
        <line y1={-R} y2={-R + 12} stroke="var(--color-steel)" strokeWidth="3" />
      </g>
      <g transform={`rotate(${bearing})`}>
        <line y1="6" y2={-R + 10} stroke="currentColor" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
        <rect x="-3" y={-R + 6} width="6" height="6" fill="currentColor" />
      </g>
      <circle r="3" fill="currentColor" />
    </svg>
  );
}
