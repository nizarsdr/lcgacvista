# LegaC Vista Properties: design language and project rules

Swiss-run real estate house for exceptional residences and select commercial property in the UAE
(Dubai, Abu Dhabi, Ras Al Khaimah). Part of the LegaC group (LegaC Capital AG, Zug; LegaC LLC, Dubai).
The site should feel like a Swiss private bank crossed with an architecture monograph, set in a vertical city:
precise, calm, expensive. **Restraint is the brief.**

## Concept

"Vista" is the view, and in the UAE the view is height. Everything is organised around elevation,
light and the vertical axis. Every property is presented by its floor, its orientation and what it sees.

## Palette (closed: Tailwind defaults are reset in `app/globals.css`)

| Token | Hex | Use |
|---|---|---|
| `navy` | #141C2B | Text; dark sections (inverted to white type) |
| `navy-2` | #2A3F5A | Hairlines (at 26% as `rule`), UI, secondary text (`muted`) |
| `white` | #FFFFFF | Type on navy; surfaces |
| `mist` | #F4F6F8 | Main light background |
| `steel` | #9DB4CF | Signal accent, sparingly: hover, active, map pins, live indicator |

- No red, orange, gold, pink, purple or teal, anywhere, ever.
- Steel fails AA as text on light grounds: use it on navy, or as a non-text accent on light.
- Inverted sections use the `theme-dark` class, which remaps `rule`, `muted` and the focus colour.

## Typography

- Latin: Neue Haas Grotesk (licence pending) → **Inter Tight** stand-in → Helvetica Neue → Arial. No serif.
- Arabic: **IBM Plex Sans Arabic** (300/400/500), limited by unicode-range so Latin falls through to the grotesk.
- Mono (coordinates, floors, references): IBM Plex Mono.
- Display: light (300), tight tracking (-0.03em). Scale tokens `text-display-xl/l/m`, `text-lead`, `text-body`, `text-small`.
- Labels: `.label`, small uppercase, tracking 0.12em, weight 500.
- Tabular numerals everywhere (set on `body`).
- Arabic: no letter-spacing, no uppercase, looser leading (handled globally). Latin islands inside Arabic
  pages get `lang="en"` (keeps tracking) and `<bdi>` or `dir="ltr"` where order matters.

## Grid and details

- Strict 12-column grid (`.grid-12`, 4 columns below 48rem) inside `.frame` (fluid margins, 2560px cap).
- 1px hairlines; tabular section numbers (`SectionHead`); `+` crosshairs on grid intersections (`Crosshair`).
- Persistent vertical scale ruler on the inline-start edge (Stage 2), mirrored in RTL.
- Square corners. Hairline buttons (`.btn-line`). Wipe underlines (`.link-wipe`).
- Shift + G overlays the grid in the browser.

## Motion

- GSAP + ScrollTrigger + Lenis. Easing `cubic-bezier(0.22, 1, 0.36, 1)` (`ease-vista`), 0.8–1.4s.
- Nothing bouncy, no springs, no overshoot. Mirror direction-dependent motion in RTL.
- Respect `prefers-reduced-motion`: no preloader, no smooth scroll, reveals become plain fades.
- Simplify effects on mobile.

## Restraint pass (owner feedback: "too many numbers, too many lines")

- One number where one is needed. No section numbers, counters, ticking data, coordinates or refs on display
  surfaces; refs stay in the Index table and URLs.
- Rules only to separate rows of data. No crosshair marks, no framed captions, no graticules.
- Figures are set in the grotesk with tabular numerals (`.mono` now means that); no monospace face.
- Drawings show their idea and nothing else: the section is an outline and one steel band; the plan names rooms
  without areas; the map is coast and pin. No custom cursor.

## Signature components (built)

- Preloader: pure CSS, only on first visit (`html.intro-play` set by the inline head script); hero waits on `--intro`.
- Hero: stills crossfade; advance is driven by the progress hairline's CSS animation end, so pause = pause the
  animation. Starts paused for reduced motion. Corner data uses `<Tick>`.
- Scale ruler: `ScaleRuler` in the layout; pages configure it with `<RulerConfig height floorHeight highlight />`.
  Logical insets must resolve in the page direction: never put `dir="ltr"` on an absolutely positioned element.
- Skyline selector: `content/skylines.ts` paths on a 480 × 160 grid, `pathLength=1`, drawn on intersection.
- Cursor and grain: desktop only; difference blending so they read on every ground.
- Split text: lines only, never characters (Arabic joins).
- Collection rail: pinned with `gsap.matchMedia` only at lg+ with motion allowed; otherwise a native snap
  scroller (`scroll-px` = page margin). Track moves +x in RTL.
- Index: filter state lives in the URL (`?emirate=&community=&type=&beds=&price=&status=&sort=&dir=&view=`),
  read on mount and written with `replaceState`. Row reordering uses GSAP Flip. Whole rows are links via a
  stretched `::after`. Never put an absolutely positioned pseudo-element on a `<tr>` (Chromium gives it a
  column); use an inset shadow on the first cell.
- Property page: ruler height = building height, steel band = the unit's floor (RulerConfig highlight).
- Self-drawing SVG: `.draw` + `pathLength="1"` inside `<DrawOnView>`. Never combine with
  `vector-effect: non-scaling-stroke`, and never show such a drawing above 1:1 (cap `max-width` at the viewBox
  width): Chrome then draws only part of the stroke. Dashed strokes use `.draw-fade` (the dash CSS overrides them).
- Labels on drawings (plans, map) are HTML positioned in %, so they stay legible on phones. Drawings are physical:
  wrap them in `[direction:ltr]`, use `left`, never logical insets.
- View simulator: canvas, outlook data per listing (`Property.outlook`, PLACEHOLDER). Sun path is an equinox
  approximation at 25° N: indicative only, and labelled so.
- Distances are computed straight-line from community reference points (content/landmarks.ts). Never quote travel times.
- Listings are only published through `lib/listings.ts`, which drops any property without a permit number.

## Banned

Generic gradient heroes, stock photography, stock skyline carousels, emoji, gold, neon, red, heart/save icons,
rounded-pill buttons, drop shadows, purple/blue "AI" gradients, countdown banners, template feel,
"Invest in your dream", "luxury lifestyle", "once in a lifetime", exclamation marks.

## Copy and compliance

- Swiss restraint: short factual sentences. Let data and photography carry it.
- No investment-return claims: no yields, no "guaranteed ROI", no "capital appreciation".
- Property information is indicative and subject to verification.
- Every listing must display its advertising permit number (Trakheesi / DLD). **A listing must not go live without it.**
- Never invent licence, ORN, permit or trade-licence numbers. Placeholders stay visibly bracketed.
- All copy lives in `content/` (dictionaries per locale, typed). Arabic must keep the English shape.
- The site is operated by LegaC Vista Properties and is separate from the investment activities of LegaC Capital AG.

## Tech

- Next.js 16 App Router, TypeScript strict, Tailwind v4 (tokens in `app/globals.css`), `proxy.ts` for locale redirect.
- Routes under `app/[locale]` (en, ar), statically generated. `PageProps` / `LayoutProps` are global generated types.
- Logical CSS properties only (`ms-`, `pe-`, `start-`, `border-s`), never left/right.
- `npm run build` must pass; review screenshots at 1440 and 390 in EN and AR after every stage.
- `node scripts/export-logo.mjs` regenerates the outlined logo files in `public/brand/`.
