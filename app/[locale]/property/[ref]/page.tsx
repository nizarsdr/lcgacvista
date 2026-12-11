import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { SectionHead } from "@/components/grid/SectionHead";
import { getDictionary } from "@/content/dictionaries";
import { plate } from "@/content/plates";
import { isLocale, locales } from "@/lib/i18n";
import { getListing, listings, refToSlug } from "@/lib/listings";
import { view } from "@/lib/listingView";
import { alternates } from "@/lib/seo";

export function generateStaticParams() {
  return locales.flatMap((locale) => listings.map((p) => ({ locale, ref: refToSlug(p.ref) })));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/[locale]/property/[ref]">): Promise<Metadata> {
  const { locale, ref } = await params;
  const p = getListing(ref);
  if (!isLocale(locale) || !p) return {};
  return { title: `${p.ref} · ${p.title[locale]}`, description: p.summary[locale], alternates: alternates(locale, `/property/${ref}`) };
}

/**
 * 05 Property page. Stage 3 stub: plate, title and key data so the index has
 * somewhere to go. Stage 4 builds the full data sheet, view simulator,
 * cross-section, floor plans, map and enquiry panel.
 */
export default async function PropertyPage({ params }: PageProps<"/[locale]/property/[ref]">) {
  const { locale, ref } = await params;
  const p = getListing(ref);
  if (!isLocale(locale) || !p) notFound();
  const t = await getDictionary(locale);
  const v = view(p, t.listing, locale);
  const img = plate(p.plates.main);

  return (
    <article className="frame py-16 md:py-24">
      <SectionHead number="05" label={v.community} aside={<bdi lang="en">{p.ref}</bdi>} />
      <h1 className="display mt-12 text-display-l md:mt-16">{p.title[locale]}</h1>
      <p className="mt-6 max-w-[52ch] text-lead text-muted">{p.summary[locale]}</p>
      <div className="relative mt-12 aspect-[3/2] overflow-hidden bg-navy">
        <Image src={img.src} alt={p.title[locale]} fill priority sizes="100vw" placeholder="blur" blurDataURL={img.blurDataURL} className="object-cover" />
      </div>
      <dl className="mt-8 grid grid-cols-2 text-small md:grid-cols-5">
        {(
          [
            [t.listing.floor, v.floor],
            [t.listing.size, v.sqft],
            [t.listing.orientation, v.orientation],
            [t.listing.price, v.price],
            [t.listing.permit, `${p.permit.number} · ${p.permit.authority}`],
          ] as const
        ).map(([k, val]) => (
          <div key={k} className="border-t border-rule py-3 pe-3">
            <dt className="label text-muted">{k}</dt>
            <dd className="mono mt-1"><bdi lang="en">{val}</bdi></dd>
          </div>
        ))}
      </dl>
      <p className="mt-8 text-small text-muted">{t.listing.indicative}</p>
    </article>
  );
}
