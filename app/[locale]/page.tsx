import { notFound } from "next/navigation";
import { RulerConfig } from "@/components/chrome/RulerConfig";
import { SectionHead } from "@/components/grid/SectionHead";
import { Hero } from "@/components/hero/Hero";
import { SkylineSelector } from "@/components/hero/SkylineSelector";
import { CollectionRail } from "@/components/listings/CollectionRail";
import { Marquee } from "@/components/listings/Marquee";
import { FadeUp, SplitReveal } from "@/components/motion/SplitReveal";
import { getDictionary } from "@/content/dictionaries";
import { heroStills } from "@/content/hero";
import { plate } from "@/content/plates";
import { communities } from "@/content/communities";
import { isLocale } from "@/lib/i18n";
import { countByEmirate, featured } from "@/lib/listings";

/** Home: 01 Hero + skyline selector, 02 Approach, 03 Collection. */
export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getDictionary(locale);
  const { hero, skyline, approach, collection } = t.home;

  const stills = heroStills.map((s) => ({ ...s, image: plate(s.plate) }));
  const counts = { dubai: countByEmirate("dubai"), "abu-dhabi": countByEmirate("abu-dhabi"), rak: countByEmirate("rak") };
  // The marquee names the communities the house works in, not only those with live listings.
  const marquee = communities.map((c) => c.name[locale]);

  return (
    <>
      {/* The home page climbs a notional 320 m tower as it scrolls. */}
      <RulerConfig height={320} floorHeight={4} />

      <Hero locale={locale} t={{ hero, compass: t.compass }} stills={stills} />
      <SkylineSelector locale={locale} t={{ skyline, emirates: t.emirates }} counts={counts} />

      {/* 02 Approach */}
      <section aria-labelledby="approach-title" className="frame py-20 md:py-32">
        <SectionHead number={approach.number} label={approach.label} id="approach-title" />
        <div className="grid-12 mt-12 md:mt-20">
          <SplitReveal className="display col-span-4 text-display-m md:col-span-10 md:col-start-2 lg:col-span-8 lg:col-start-2">
            {approach.manifesto}
          </SplitReveal>
        </div>
        <ol className="grid-12 mt-16 gap-y-10 md:mt-28">
          {approach.principles.map((p, i) => (
            <li key={p.title} className="col-span-4">
              <FadeUp delay={i * 0.12} className="h-full border-s border-rule ps-5 md:ps-6">
                <span className="mono block text-muted" lang="en">
                  {approach.number}.{i + 1}
                </span>
                <h3 className="mt-8 text-lead font-normal md:mt-14">{p.title}</h3>
                <p className="mt-3 max-w-[38ch] text-small text-muted">{p.body}</p>
              </FadeUp>
            </li>
          ))}
        </ol>
      </section>

      {/* 03 Collection */}
      <section aria-labelledby="collection-title" className="pt-4 md:pt-8">
        <div className="frame">
          <SectionHead
            number={collection.number}
            label={collection.label}
            id="collection-title"
          />
          <div className="grid-12 mt-12 items-end gap-y-8 md:mt-20">
            <SplitReveal as="h2" className="display col-span-4 text-display-l md:col-span-6">
              {collection.title}
            </SplitReveal>
            <p className="col-span-4 max-w-[40ch] text-body text-muted md:col-span-4 md:col-start-9">{collection.intro}</p>
          </div>
        </div>
        <CollectionRail locale={locale} items={featured} t={{ listing: t.listing, collection }} />
        <Marquee items={marquee} label={t.nav.communities} />
      </section>
    </>
  );
}
