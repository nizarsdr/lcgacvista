import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { RulerConfig } from "@/components/chrome/RulerConfig";
import { Crosshair } from "@/components/grid/Crosshair";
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
import { bearingToPoint8, formatCoords, formatNumber, pad, sqftToSqm } from "@/lib/format";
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

/** A sub-section of the property page: "05.3  View" on a hairline. */
function Part({ n, label, id, intro, children }: { n: number; label: string; id: string; intro?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="relative border-t border-rule pt-5">
      <Crosshair className="-top-[6px] -start-[6px]" />
      <div className="flex items-baseline gap-6">
        <span className="mono text-muted" lang="en">05.{n}</span>
        <h2 id={id} className="label">{label}</h2>
      </div>
      {intro && <p className="mt-6 max-w-[48ch] text-small text-muted">{intro}</p>}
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
    .slice(0, 4);
  const pins: MapPin[] = [
    ...listings.filter((o) => o.ref !== p.ref).map((o) => ({ id: o.ref, coords: o.coords, kind: "listing" as const })),
    ...nearest.map((l, i) => ({ id: l.id, coords: l.coords, kind: "landmark" as const, label: String(i + 1) })),
    { id: p.ref, coords: p.coords, kind: "primary", label: p.ref },
  ];

  // Prev / next in the collection
  const idx = listings.findIndex((o) => o.ref === p.ref);
  const prev = listings[(idx - 1 + listings.length) % listings.length]!;
  const next = listings[(idx + 1) % listings.length]!;

  const sqm = Math.round(sqftToSqm(p.sizeSqft));
  const rows: [string, ReactNode, boolean?][] = [
    [L.reference, p.ref, true],
    [L.type, v.type],
    [L.status, v.status],
    [L.community, v.community],
    [L.building, p.building[locale]],
    [L.floor, v.floor, true],
    [P.data.elevation, `${Math.round(elevation)} m`, true],
    [L.orientation, `${v.orientation} · ${t.compass[bearingToPoint8(p.orientation)]}`],
    [P.data.views, v.views],
    [L.size, `${v.sqft} · ${formatNumber(sqm)} m²`, true],
    ...(p.plotSqft ? ([[P.data.plotSize, `${formatNumber(p.plotSqft)} sq ft · ${formatNumber(Math.round(sqftToSqm(p.plotSqft)))} m²`, true]] as [string, ReactNode, boolean][]) : []),
    [L.bedrooms, v.beds, true],
    [L.bathrooms, p.bathrooms ?? L.notApplicable, true],
    [L.serviceCharge, p.serviceCharge ? `${p.serviceCharge} ${L.perSqftYear}` : L.notApplicable, true],
    [L.tenure, p.freehold ? L.freehold : L.leasehold],
    [L.completion, String(p.completion), true],
    [L.coordinates, formatCoords(p.coords), true],
    [L.price, v.price, true],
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
        <SectionHead number={P.number} label={v.community} aside={<bdi lang="en">{p.ref}</bdi>} />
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
        <dl className="mt-12 grid grid-cols-2 border-t border-navy md:mt-16 md:grid-cols-5">
          {(
            [
              [L.floor, v.floor],
              [P.hero.facing, v.orientation],
              [L.size, v.sqft],
              [L.price, v.price],
            ] as const
          ).map(([k, val]) => (
            <div key={k} className="border-b border-rule py-4 pe-4 md:border-b-0">
              <dt className="label text-muted">{k}</dt>
              <dd className="mono mt-2 text-small md:text-body"><bdi lang="en">{val}</bdi></dd>
            </div>
          ))}
          <div className="col-span-2 flex items-center py-4 md:col-span-1 md:justify-end">
            <a href="#enquire" className="btn-line">{P.location.enquire}</a>
          </div>
        </dl>
      </header>

      {/* Lead plate with corner data */}
      <figure className="frame mt-4">
        <div className="relative">
        <div className="relative aspect-[4/3] overflow-hidden bg-navy md:aspect-[21/9]">
          <Image src={main.src} alt={p.title[locale]} fill priority sizes="100vw" placeholder="blur" blurDataURL={main.blurDataURL} className="object-cover" />
          <div className="absolute inset-0 bg-navy/20" />
          <div className="mono absolute inset-x-4 top-4 flex justify-between text-white md:inset-x-6 md:top-6">
            <bdi lang="en">{p.ref}</bdi>
            <bdi lang="en">{formatCoords(p.coords)}</bdi>
          </div>
          <div className="absolute inset-x-4 bottom-4 flex items-end justify-between text-white md:inset-x-6 md:bottom-6">
            <div>
              <p className="label text-white/80">{P.hero.facing}</p>
              <p className="mono mt-1"><bdi lang="en">{v.orientation}</bdi></p>
            </div>
            <div className="text-end">
              <p className="label text-white/80">{P.hero.elevation}</p>
              <p className="mono mt-1"><bdi lang="en">{Math.round(elevation)} m · {v.floor}</bdi></p>
            </div>
          </div>
        </div>
        <Crosshair className="-bottom-[6px] -start-[6px]" />
        <Crosshair className="-bottom-[6px] -end-[6px]" />
        </div>
      </figure>

      {/* Body: content and the enquiry column */}
      <div className="frame mt-20 md:mt-32">
        <div className="grid-12 gap-y-20">
          <div className="col-span-4 grid gap-20 md:col-span-8 md:gap-28 lg:col-span-8">
            <Part n={1} label={P.sections.data} id="data">
              <dl className="grid md:grid-cols-2 md:gap-x-[var(--gutter)]">
                {rows.map(([k, val, latin]) => (
                  <div key={k} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 border-b border-rule py-3">
                    <dt className="label pt-0.5 text-muted">{k}</dt>
                    <dd className={latin ? "mono text-small" : "text-small"}>{latin ? <bdi lang="en">{val}</bdi> : val}</dd>
                  </div>
                ))}
                {/* COMPLIANCE: the advertising permit is shown on every listing. */}
                <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 border-b border-rule border-s-2 border-s-steel py-3 ps-3">
                  <dt className="label pt-0.5">{L.permit}</dt>
                  <dd className="mono text-small"><bdi lang="en">{p.permit.number} · {p.permit.authority}</bdi></dd>
                </div>
              </dl>
              <p className="mt-4 text-small text-muted">{L.indicative}</p>
            </Part>

            <Part n={2} label={P.sections.plates} id="plates">
              <Gallery plates={gallery} alt={p.title[locale]} refCode={p.ref} t={P.plates} />
            </Part>

            <Part n={3} label={P.sections.view} id="view" intro={P.view.intro}>
              <ViewSimulator refCode={p.ref} orientation={p.orientation} elevation={elevation} outlook={p.outlook} t={P.view} compass={t.compass} views={L.views} />
            </Part>

            {p.type !== "plot" && (
              <Part n={4} label={P.sections.section} id="section" intro={P.section.intro}>
                <div className="max-w-[40rem]">
                  <CrossSection p={p} t={P.section} />
                </div>
              </Part>
            )}

            <Part n={p.type === "plot" ? 4 : 5} label={P.sections.plan} id="plan" intro={P.plan.intro}>
              <FloorPlan plan={planFor(p)} orientation={p.orientation} t={P.plan} facing={floorplanFacing(p, facing)} />
            </Part>

            <Part n={p.type === "plot" ? 5 : 6} label={P.sections.location} id="location" intro={P.location.intro}>
              <CoastMap pins={pins} label={P.location.map} sea={P.location.sea} bounds={EMIRATE_BOUNDS[p.emirate]} />
              <ol className="mt-8 border-t border-navy">
                {nearest.map((l, i) => (
                  <li key={l.id} className="grid grid-cols-[2rem_1fr_auto] items-baseline gap-4 border-b border-rule py-3 text-small">
                    <span className="mono text-muted" lang="en">{i + 1}</span>
                    <span>{l.name[locale]}</span>
                    <span className="mono"><bdi lang="en">{P.location.distance.replace("{n}", l.km.toFixed(1))}</bdi></span>
                  </li>
                ))}
              </ol>
              <p className="mt-4 text-small text-muted">{P.location.straight}</p>
            </Part>

            <Part n={p.type === "plot" ? 6 : 7} label={P.sections.note} id="note">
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
              <div className="border-t border-navy pt-5">
                <p className="label text-muted">{L.price}</p>
                <p className="mono mt-2 text-lead"><bdi lang="en">{v.price}</bdi></p>
                <p className="mt-4 label text-muted">{L.permit}</p>
                <p className="mono mt-1 text-small"><bdi lang="en">{p.permit.number}</bdi></p>
                {/* PLACEHOLDER: link the generated data-sheet PDF per listing. */}
                <div className="mt-6 flex items-baseline justify-between border-t border-rule pt-4">
                  <span className="text-small">{P.pdf.label}</span>
                  <span className="label text-muted">{P.pdf.soon}</span>
                </div>
              </div>
              <div className="mt-10">
                <EnquiryPanel refCode={p.ref} title={p.title[locale]} locale={locale} t={P.enquiry} />
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Pager */}
      <nav aria-label={t.nav.collection} className="frame mt-24 grid grid-cols-2 border-t border-navy md:mt-36">
        {[
          [P.pager.prev, prev],
          [P.pager.next, next],
        ].map(([label, o], i) => {
          const q = o as typeof p;
          return (
            <Link key={i} href={href(locale, `/property/${refToSlug(q.ref)}`)} className={`group block py-8 ${i ? "border-s border-rule ps-[var(--gutter)] text-end" : "pe-[var(--gutter)]"}`}>
              <span className="label text-muted">{label as string}</span>
              <span className="mono mt-3 block" lang="en"><bdi>{q.ref}</bdi></span>
              <span className="link-wipe mt-1 inline-block text-lead">{q.title[locale]}</span>
            </Link>
          );
        })}
      </nav>
      <div className="h-24 md:h-36" />
    </article>
  );
}
