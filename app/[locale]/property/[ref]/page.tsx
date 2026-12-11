import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { RulerConfig } from "@/components/chrome/RulerConfig";
import { SectionHead } from "@/components/grid/SectionHead";
import { CoastMap, type MapPin } from "@/components/map/CoastMap";
import { FadeUp } from "@/components/motion/SplitReveal";
import { CrossSection } from "@/components/property/CrossSection";
import { EnquiryPanel } from "@/components/property/EnquiryPanel";
import { FloorPlan } from "@/components/property/FloorPlan";
import { Gallery } from "@/components/property/Gallery";
import { ViewSimulator } from "@/components/property/ViewSimulator";
import { getDictionary } from "@/content/dictionaries";
import { landmarks } from "@/content/landmarks";
import { plate } from "@/content/plates";
import { bearingToPoint8, formatNumber, pad, sqftToSqm } from "@/lib/format";
import { distanceKm, EMIRATE_BOUNDS } from "@/lib/geo";
import { planFor } from "@/lib/floorplan";
import { href, isLocale, locales } from "@/lib/i18n";
import { getListing, listings, refToSlug } from "@/lib/listings";
import { floorplanFacing, view } from "@/lib/listingView";
import { alternates } from "@/lib/seo";

export function generateStaticParams() {
  return locales.flatMap((locale) => listings.map((p) => ({ locale, ref: refToSlug(p.ref) })));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/[locale]/property/[ref]">): Promise<Metadata> {
  const { locale, ref } = await params;
  const p = getListing(ref);
  if (!isLocale(locale) || !p) return {};
  const img = plate(p.plates.main);
  return {
    title: `${p.ref} · ${p.title[locale]}`,
    description: p.summary[locale],
    alternates: alternates(locale, `/property/${refToSlug(p.ref)}`),
    openGraph: { images: [{ url: img.src, width: img.width, height: img.height }] },
  };
}

/** A sub-section of the property page: a quiet label, an optional line of intro, the content. */
function Part({ label, id, intro, children }: { label: string; id: string; intro?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="label text-muted">{label}</h2>
      {intro && <p className="mt-4 max-w-[48ch] text-body">{intro}</p>}
      <div className="mt-8 md:mt-10">{children}</div>
    </section>
  );
}

/**
 * 05 Property page: the data sheet of one listing, with plates, the view
 * simulator, the building section, a schematic plan, the location, and the
 * enquiry panel. The scale ruler shows the building's height and the unit's
 * floor as a steel band.
 */
export default async function PropertyPage({ params }: PageProps<"/[locale]/property/[ref]">) {
  const { locale, ref } = await params;
  const p = getListing(ref);
  if (!isLocale(locale) || !p) notFound();
  const t = await getDictionary(locale);
  const P = t.property;
  const L = t.listing;
  const v = view(p, L, locale);
  const main = plate(p.plates.main);
  const gallery = p.plates.gallery.map(plate);

  // Geometry of the unit in its building
  const floors = p.floors ?? 2;
  const height = p.buildingHeight ?? floors * 4.5;
  const fh = height / floors;
  const elevation = p.floor ? p.floor * fh : p.type === "villa" ? 4 : 1.5;
  const facing = `${P.hero.facing} ${t.compass[bearingToPoint8(p.orientation)]}`;

  // Location
  const nearest = landmarks
    .map((l) => ({ ...l, km: distanceKm(p.coords, l.coords) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, 3);
  const pins: MapPin[] = [
    ...listings.filter((o) => o.ref !== p.ref).map((o) => ({ id: o.ref, coords: o.coords, kind: "listing" as const })),
    { id: p.ref, coords: p.coords, kind: "primary", label: p.ref },
  ];

  // Prev / next in the collection
  const idx = listings.findIndex((o) => o.ref === p.ref);
  const prev = listings[(idx - 1 + listings.length) % listings.length]!;
  const next = listings[(idx + 1) % listings.length]!;

  const sqm = Math.round(sqftToSqm(p.sizeSqft));
  const rows: [string, ReactNode][] = [
    [L.type, `${v.type} · ${v.status}`],
    ...(p.floor ? ([[L.floor, `${p.floor} / ${p.floors}`]] as [string, ReactNode][]) : []),
    [L.size, `${v.sqft} · ${formatNumber(sqm)} m²`],
    ...(p.plotSqft ? ([[P.data.plotSize, `${formatNumber(p.plotSqft)} sq ft`]] as [string, ReactNode][]) : []),
    ...(p.bedrooms !== null ? ([[L.bedrooms, `${v.beds} · ${p.bathrooms ?? "—"} ${L.bathrooms.toLowerCase()}`]] as [string, ReactNode][]) : []),
    [P.data.views, `${v.views} · ${facing}`],
    [L.tenure, p.freehold ? L.freehold : L.leasehold],
    [L.completion, String(p.completion)],
  ];

  return (
    <article>
      <RulerConfig
        height={Math.max(12, Math.round(height))}
        floorHeight={Math.round(fh * 10) / 10}
        highlight={p.floor ? { from: elevation - fh, to: elevation, label: `FL ${pad(p.floor)}` } : undefined}
      />

      {/* Head */}
      <header className="frame pt-12 md:pt-20">
        <SectionHead label={v.community} />
        <div className="grid-12 mt-10 items-end gap-y-8 md:mt-16">
          <div className="col-span-4 md:col-span-8">
            <Link href={href(locale, "/collection")} className="label link-wipe text-muted">
              <span aria-hidden="true" className="inline-block rtl:-scale-x-100">←</span> {P.back}
            </Link>
            <h1 className="display reveal-line mt-6 text-display-l">
              <span>{p.title[locale]}</span>
            </h1>
          </div>
          <p className="col-span-4 max-w-[40ch] text-lead text-muted md:col-span-4">{p.summary[locale]}</p>
        </div>
        <div className="mt-10 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-4 md:mt-14">
          <p className="text-body">
            {p.floor ? `${L.floor} ${p.floor}` : v.type} · {v.sqft} · <span className="tabular-nums"><bdi lang="en">{v.price}</bdi></span>
          </p>
          <a href="#enquire" className="label link-wipe">{P.location.enquire}</a>
        </div>
      </header>

      {/* Lead plate with corner data */}
      <figure className="frame mt-4">
        <div className="relative">
        <div className="relative aspect-[4/3] overflow-hidden bg-navy md:aspect-[21/9]">
          <Image src={main.src} alt={p.title[locale]} fill priority sizes="100vw" placeholder="blur" blurDataURL={main.blurDataURL} className="object-cover" />
        </div>
        </div>
      </figure>

      {/* Body: content and the enquiry column */}
      <div className="frame mt-20 md:mt-32">
        <div className="grid-12 gap-y-20">
          <div className="col-span-4 grid gap-24 md:col-span-8 md:gap-36 lg:col-span-7">
            <Part label={P.sections.data} id="data">
              <dl className="max-w-[40rem]">
                {rows.map(([k, val]) => (
                  <div key={k} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 border-b border-rule py-3.5">
                    <dt className="text-small text-muted">{k}</dt>
                    <dd className="text-small tabular-nums">{val}</dd>
                  </div>
                ))}
                {/* COMPLIANCE: the advertising permit is shown on every listing. */}
                <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 py-3.5">
                  <dt className="text-small text-muted">{L.permit}</dt>
                  <dd className="text-small"><bdi lang="en">{p.permit.number} · {p.permit.authority}</bdi></dd>
                </div>
              </dl>
              <p className="mt-4 text-small text-muted">{L.indicative}</p>
            </Part>

            <Part label={P.sections.plates} id="plates">
              <Gallery plates={gallery} alt={p.title[locale]} refCode={p.ref} t={P.plates} />
            </Part>

            <Part label={P.sections.view} id="view" intro={P.view.intro}>
              <ViewSimulator refCode={p.ref} orientation={p.orientation} elevation={elevation} outlook={p.outlook} t={P.view} compass={t.compass} views={L.views} />
            </Part>

            {p.type !== "plot" && (
              <Part label={P.sections.section} id="section" intro={P.section.intro}>
                <div className="max-w-[40rem]">
                  <CrossSection p={p} t={P.section} />
                </div>
              </Part>
            )}

            <Part label={P.sections.plan} id="plan" intro={P.plan.intro}>
              <FloorPlan plan={planFor(p)} orientation={p.orientation} t={P.plan} facing={floorplanFacing(p, facing)} />
            </Part>

            <Part label={P.sections.location} id="location" intro={P.location.intro}>
              <CoastMap pins={pins} label={P.location.map} sea={P.location.sea} bounds={EMIRATE_BOUNDS[p.emirate]} />
              <ul className="mt-8 max-w-[40rem]">
                {nearest.map((l) => (
                  <li key={l.id} className="flex items-baseline justify-between gap-4 border-b border-rule py-3.5 text-small">
                    <span>{l.name[locale]}</span>
                    <span className="tabular-nums text-muted"><bdi lang="en">{P.location.distance.replace("{n}", String(Math.round(l.km)))}</bdi></span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-small text-muted">{P.location.straight}</p>
            </Part>

            <Part label={P.sections.note} id="note">
              <FadeUp className="grid gap-8 md:grid-cols-8">
                <p className="text-lead md:col-span-5">{p.note[locale]}</p>
                <dl className="grid content-start gap-3 text-small md:col-span-3">
                  <div className="border-b border-rule pb-3">
                    <dt className="label text-muted">{P.note.developer}</dt>
                    <dd className="mt-1">{p.developer}</dd>
                  </div>
                  <div className="border-b border-rule pb-3">
                    <dt className="label text-muted">{L.building}</dt>
                    <dd className="mt-1">{p.building[locale]}</dd>
                  </div>
                  <div className="border-b border-rule pb-3">
                    <dt className="label text-muted">{P.note.completion}</dt>
                    <dd className="mono mt-1" lang="en">{p.completion}</dd>
                  </div>
                </dl>
              </FadeUp>
            </Part>
          </div>

          {/* Enquiry column */}
          <aside id="enquire" className="col-span-4 scroll-mt-24 md:col-span-8 lg:col-span-4 lg:col-start-9">
            <div className="lg:sticky lg:top-[calc(var(--nav-h)+2rem)]">
              <p className="text-display-m font-light tabular-nums"><bdi lang="en">{v.price}</bdi></p>
              <p className="mt-2 text-small text-muted">{L.permit}: <bdi lang="en">{p.permit.number}</bdi></p>
              <div className="mt-10">
                <EnquiryPanel refCode={p.ref} title={p.title[locale]} locale={locale} t={P.enquiry} />
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Pager */}
      <nav aria-label={t.nav.collection} className="frame mt-24 grid grid-cols-2 border-t border-rule md:mt-36">
        {[
          [P.pager.prev, prev],
          [P.pager.next, next],
        ].map(([label, o], i) => {
          const q = o as typeof p;
          return (
            <Link key={i} href={href(locale, `/property/${refToSlug(q.ref)}`)} className={`group block py-8 ${i ? "border-s border-rule ps-[var(--gutter)] text-end" : "pe-[var(--gutter)]"}`}>
              <span className="label text-muted">{label as string}</span>
              <span className="link-wipe mt-3 inline-block text-lead">{q.title[locale]}</span>
            </Link>
          );
        })}
      </nav>
      <div className="h-24 md:h-36" />
    </article>
  );
}
