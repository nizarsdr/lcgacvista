import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RulerConfig } from "@/components/chrome/RulerConfig";
import { SectionHead } from "@/components/grid/SectionHead";
import { IndexView } from "@/components/listings/IndexView";
import { communities } from "@/content/communities";
import { getDictionary } from "@/content/dictionaries";
import { isLocale } from "@/lib/i18n";
import { listings } from "@/lib/listings";
import { alternates } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/collection">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getDictionary(locale);
  return { title: t.index.title, description: t.index.intro, alternates: alternates(locale, "/collection") };
}

/** 04 Index: the full collection as a filterable, sortable table. */
export default async function CollectionPage({ params }: PageProps<"/[locale]/collection">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getDictionary(locale);
  const used = communities.filter((c) => listings.some((p) => p.community === c.slug));

  return (
    <div className="frame py-16 md:py-24">
      <RulerConfig height={120} floorHeight={4} />
      <SectionHead number={t.index.number} label={t.index.label} aside={<bdi lang="en">{String(listings.length).padStart(2, "0")}</bdi>} />
      <div className="grid-12 mb-14 mt-12 items-end gap-y-6 md:mb-20 md:mt-20">
        <h1 className="display col-span-4 text-display-l md:col-span-7">{t.index.title}</h1>
        <p className="col-span-4 max-w-[42ch] text-lead text-muted md:col-span-4 md:col-start-9">{t.index.intro}</p>
      </div>
      <IndexView locale={locale} listings={listings} communities={used} t={{ listing: t.listing, index: t.index, emirates: t.emirates }} />
    </div>
  );
}
