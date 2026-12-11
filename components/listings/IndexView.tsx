"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { Flip } from "gsap/Flip";
import type { Dictionary } from "@/content/dictionaries/en";
import { plate } from "@/content/plates";
import { pad } from "@/lib/format";
import { href, type Locale } from "@/lib/i18n";
import { applyFilters, priceBands, refToSlug, sortListings, type Filters, type SortKey } from "@/lib/listings";
import { view } from "@/lib/listingView";
import type { Community, EmirateId, Property, PropertyType } from "@/lib/types";

gsap.registerPlugin(Flip);

type Props = {
  locale: Locale;
  listings: Property[];
  communities: Community[];
  t: { listing: Dictionary["listing"]; index: Dictionary["index"]; emirates: Dictionary["emirates"] };
};

type Mode = "table" | "map" | "gallery";
const EMIRATES: EmirateId[] = ["dubai", "abu-dhabi", "rak"];
const TYPES: PropertyType[] = ["apartment", "penthouse", "villa", "plot", "commercial"];
const BEDS = ["0", "1", "2", "3", "4", "5+"];
const SORT_KEYS: SortKey[] = ["ref", "community", "type", "size", "price"];
const MODES: Mode[] = ["table", "map", "gallery"];
const FILTER_KEYS = ["emirate", "community", "type", "beds", "price", "status"] as const;

function readURL(): { f: Filters; sort: SortKey; dir: "asc" | "desc"; mode: Mode } {
  const q = new URLSearchParams(window.location.search);
  const f: Filters = {};
  for (const k of FILTER_KEYS) {
    const v = q.get(k);
    if (v) (f as Record<string, string>)[k] = v;
  }
  return {
    f,
    sort: SORT_KEYS.includes(q.get("sort") as SortKey) ? (q.get("sort") as SortKey) : "ref",
    dir: q.get("dir") === "desc" ? "desc" : "asc",
    mode: MODES.includes(q.get("view") as Mode) ? (q.get("view") as Mode) : "table",
  };
}

/**
 * 04 Index: the whole collection as a table, with filters, sorting and three
 * views. State lives in the URL (shareable, back-button friendly) and is
 * applied after hydration, so the server renders the full, unfiltered table.
 * Rows move to their new places with GSAP Flip; new rows fade in.
 */
export function IndexView({ locale, listings, communities, t }: Props) {
  const L = t.listing;
  const I = t.index;
  const [f, setF] = useState<Filters>({});
  const [sort, setSort] = useState<SortKey>("ref");
  const [dir, setDir] = useState<"asc" | "desc">("asc");
  const [mode, setMode] = useState<Mode>("table");
  const listRef = useRef<HTMLElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);

  useEffect(() => {
    const s = readURL();
    setF(s.f); setSort(s.sort); setDir(s.dir); setMode(s.mode);
  }, []);

  // Keep the URL in step with the state.
  useEffect(() => {
    const q = new URLSearchParams();
    for (const k of FILTER_KEYS) if (f[k]) q.set(k, String(f[k]));
    if (sort !== "ref") q.set("sort", sort);
    if (dir !== "asc") q.set("dir", dir);
    if (mode !== "table") q.set("view", mode);
    const qs = q.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  }, [f, sort, dir, mode]);

  const nameOf = useCallback((slug: string) => communities.find((c) => c.slug === slug)?.name[locale] ?? slug, [communities, locale]);
  const results = useMemo(() => sortListings(applyFilters(listings, f), sort, dir, nameOf), [listings, f, sort, dir, nameOf]);
  const communityOptions = communities.filter((c) => !f.emirate || c.emirate === f.emirate);

  // Capture positions before state changes, animate after.
  const capture = () => {
    const items = listRef.current?.querySelectorAll("[data-flip]");
    if (items?.length && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) flipState.current = Flip.getState(items);
  };
  useLayoutEffect(() => {
    const state = flipState.current;
    if (!state) return;
    flipState.current = null;
    Flip.from(state, {
      duration: 0.8,
      ease: "expo.out",
      absolute: false,
      nested: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.8, ease: "expo.out", stagger: 0.04 }),
    });
  }, [results, mode]);

  const set = (patch: Partial<Filters>) => {
    capture();
    setF((prev) => {
      const next = { ...prev, ...patch };
      // a community outside the chosen emirate no longer applies
      if (patch.emirate !== undefined && next.community && communities.find((c) => c.slug === next.community)?.emirate !== next.emirate) delete next.community;
      for (const k of FILTER_KEYS) if (!next[k]) delete next[k];
      return next;
    });
  };
  const sortBy = (key: SortKey) => {
    capture();
    if (key === sort) setDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSort(key); setDir("asc"); }
  };
  const active = FILTER_KEYS.some((k) => f[k]);

  // Hover preview that follows the pointer over table rows (desktop only).
  const [preview, setPreview] = useState<{ ref: string; x: number; y: number } | null>(null);
  const fine = useRef(false);
  useEffect(() => { fine.current = window.matchMedia("(hover: hover) and (pointer: fine)").matches; }, []);

  const SortTh = ({ k, label, className = "" }: { k: SortKey; label: string; className?: string }) => (
    <th scope="col" aria-sort={sort === k ? (dir === "asc" ? "ascending" : "descending") : "none"} className={`py-3 font-normal ${className.includes("text-end") ? "" : "pe-4 text-start"} ${className}`}>
      <button type="button" onClick={() => sortBy(k)} className="label group inline-flex items-center gap-2" aria-label={I.sortBy.replace("{col}", label)}>
        <span>{label}</span>
        <span aria-hidden="true" className={`mono transition-opacity ${sort === k ? "opacity-100" : "opacity-0 group-hover:opacity-50"}`}>
          {sort === k && dir === "desc" ? "↓" : "↑"}
        </span>
      </button>
    </th>
  );

  return (
    <div>
      {/* Filters */}
      <section aria-label={I.filters} className="border-t border-rule pt-6">
        <div className="grid-12 gap-y-6">
          <div className="col-span-4 md:col-span-7 lg:col-span-6">
            <p className="label mb-3 text-muted">{I.emirate}</p>
            <div className="seg flex-wrap">
              <button type="button" aria-pressed={!f.emirate} onClick={() => set({ emirate: undefined })}>{I.all}</button>
              {EMIRATES.map((e) => (
                <button key={e} type="button" aria-pressed={f.emirate === e} onClick={() => set({ emirate: e })}>{t.emirates[e]}</button>
              ))}
            </div>
          </div>
          <div className="col-span-4 md:col-span-5 lg:col-span-4">
            <p className="label mb-3 text-muted">{I.status}</p>
            <div className="seg">
              <button type="button" aria-pressed={!f.status} onClick={() => set({ status: undefined })}>{I.all}</button>
              {(["ready", "off-plan"] as const).map((s) => (
                <button key={s} type="button" aria-pressed={f.status === s} onClick={() => set({ status: s })}>{L.statuses[s]}</button>
              ))}
            </div>
          </div>

          {(
            [
              ["community", I.community, communityOptions.map((c) => [c.slug, c.name[locale]] as const)],
              ["type", I.type, TYPES.map((x) => [x, L.types[x]] as const)],
              ["beds", I.bedrooms, BEDS.map((b) => [b, b === "0" ? L.studio : b] as const)],
              ["price", I.price, priceBands.map((b) => [b.id, I.priceBands[b.id]] as const)],
            ] as const
          ).map(([key, label, options]) => (
            <label key={key} className="col-span-2 md:col-span-3">
              <span className="label block text-muted">{label}</span>
              <select
                className="select-line mt-1"
                value={(f[key] as string | undefined) ?? ""}
                onChange={(e) => set({ [key]: e.target.value || undefined } as Partial<Filters>)}
              >
                <option value="">{I.any}</option>
                {options.map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
            </label>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-4">
          <p className="mono text-muted" aria-live="polite">
            {I.results.replace("{n}", pad(results.length)).replace("{total}", pad(listings.length))}
          </p>
          <div className="flex flex-wrap items-center gap-6">
            {active && (
              <button type="button" className="label link-wipe min-h-11" onClick={() => { capture(); setF({}); }}>
                {I.reset}
              </button>
            )}
            <div className="flex items-center gap-3">
              <span className="label text-muted">{I.view}</span>
              <div className="seg">
                {(["table", "map", "gallery"] as const).map((m) => (
                  <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}>{I.views[m]}</button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Results */}
      <section ref={listRef} className="mt-6">
        {results.length === 0 && <p className="border-t border-rule py-16 text-lead text-muted">{I.empty}</p>}

        {mode === "table" && results.length > 0 && (
          <table className="w-full border-collapse text-small" onMouseLeave={() => setPreview(null)}>
            <caption className="sr-only">{I.title}</caption>
            <thead className="max-md:sr-only">
              <tr className="border-b border-rule-strong">
                <SortTh k="ref" label={L.reference} className="ps-3" />
                <SortTh k="community" label={L.community} />
                <SortTh k="type" label={L.type} />
                <th scope="col" className="label py-3 pe-4 text-start font-normal max-lg:hidden">{L.floor}</th>
                <th scope="col" className="label py-3 pe-4 text-start font-normal max-lg:hidden">{L.beds}</th>
                <SortTh k="size" label={L.size} />
                <SortTh k="price" label={L.price} className="text-end" />
              </tr>
            </thead>
            <tbody>
              {results.map((p) => {
                const v = view(p, L, locale);
                return (
                  <tr
                    key={p.ref}
                    data-flip
                    data-flip-id={p.ref}
                    className="index-row border-b border-rule max-md:grid max-md:grid-cols-2 max-md:gap-x-4 max-md:gap-y-1 max-md:py-4"
                    onMouseMove={(e) => fine.current && setPreview({ ref: p.ref, x: e.clientX, y: e.clientY })}
                  >
                    <td className="py-4 pe-4 ps-3 max-md:p-0">
                      <Link href={href(locale, `/property/${refToSlug(p.ref)}`)} className="row-link mono" lang="en">
                        <bdi>{p.ref}</bdi>
                        <span className="sr-only"> — {p.title[locale]}</span>
                      </Link>
                    </td>
                    <td className="py-4 pe-4 max-md:order-3 max-md:col-span-2 max-md:p-0 max-md:text-body">
                      <span className="block">{v.community}</span>
                      <span className="label block text-muted md:mt-1">{t.emirates[p.emirate]}</span>
                    </td>
                    <td className="py-4 pe-4 max-md:order-4 max-md:p-0">
                      {v.type} <span className="text-muted">· {v.status}</span>
                    </td>
                    <td className="mono py-4 pe-4 max-lg:hidden"><bdi lang="en">{v.floor}</bdi></td>
                    <td className="mono py-4 pe-4 max-lg:hidden">{v.beds}</td>
                    <td className="py-4 pe-4 max-md:order-5 max-md:p-0 max-md:text-end">
                      <bdi className="mono block" lang="en">{v.sqft}</bdi>
                      <bdi className="mono block text-muted max-md:hidden" lang="en">{v.sqm}</bdi>
                    </td>
                    <td className="mono py-4 text-end max-md:order-2 max-md:p-0">
                      <bdi lang="en">{v.price}</bdi>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {mode === "gallery" && results.length > 0 && (
          <ul className="grid-12 gap-y-12">
            {results.map((p) => {
              const v = view(p, L, locale);
              const img = plate(p.plates.main);
              return (
                <li key={p.ref} data-flip data-flip-id={p.ref} className="col-span-4">
                  <Link href={href(locale, `/property/${refToSlug(p.ref)}`)} className="group block">
                    <div className="relative aspect-[4/3] overflow-hidden bg-navy">
                      <Image src={img.src} alt={p.title[locale]} fill sizes="(min-width: 48rem) 33vw, 100vw" placeholder="blur" blurDataURL={img.blurDataURL} className="object-cover transition-transform duration-[1400ms] ease-vista group-hover:scale-[1.03]" />
                    </div>
                    <div className="mt-3 flex items-baseline justify-between border-b border-rule pb-2">
                      <span className="mono" lang="en"><bdi>{p.ref}</bdi></span>
                      <span className="label text-muted">{v.type}</span>
                    </div>
                    <h3 className="mt-3 text-lead">{p.title[locale]}</h3>
                    <p className="mt-1 text-small text-muted">{v.community}</p>
                    <p className="mono mt-3 flex justify-between"><bdi lang="en">{v.sqft}</bdi><bdi lang="en">{v.price}</bdi></p>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}

        {mode === "map" && (
          <div className="flex min-h-[40vh] items-center justify-center border border-rule">
            <p className="max-w-[40ch] text-center text-small text-muted">{I.mapNote}</p>
          </div>
        )}

        <p className="mt-8 text-small text-muted">{L.indicative}</p>
      </section>

      {/* Pointer-following preview of the hovered row */}
      {mode === "table" && preview && (() => {
        const p = listings.find((x) => x.ref === preview.ref);
        if (!p) return null;
        const img = plate(p.plates.main);
        return (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed left-0 top-0 z-[70] hidden w-[18rem] lg:block"
            style={{ transform: `translate3d(${preview.x + 28}px, ${preview.y - 100}px, 0)` }}
          >
            <div className="relative aspect-[3/2] overflow-hidden border border-navy bg-navy">
              <Image src={img.src} alt="" fill sizes="18rem" className="object-cover" />
            </div>
          </div>
        );
      })()}
    </div>
  );
}
