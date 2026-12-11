import { notFound } from "next/navigation";
import { RulerConfig } from "@/components/chrome/RulerConfig";
import { SectionHead } from "@/components/grid/SectionHead";
import { Hero } from "@/components/hero/Hero";
import { SkylineSelector } from "@/components/hero/SkylineSelector";
import { FadeUp, SplitReveal } from "@/components/motion/SplitReveal";
import { getDictionary } from "@/content/dictionaries";
import { heroStills } from "@/content/hero";
import { plate } from "@/content/plates";
import { site } from "@/content/site";
import { isLocale } from "@/lib/i18n";

/** Home: 01 Hero + skyline selector, 02 Approach, 03 Collection (Stage 3). */
export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getDictionary(locale);
  const { hero, skyline, approach, collection } = t.home;

  const stills = heroStills.map((s) => ({ ...s, image: plate(s.plate) }));
  const clocks = site.offices.map((o) => ({ id: o.id, code: o.id === "dubai" ? "DXB" : "ZUG", timeZone: o.timeZone }));

  return (
    <>
      {/* The home page climbs a notional 320 m tower as it scrolls. */}
      <RulerConfig height={320} floorHeight={4} />

      <Hero locale={locale} t={{ hero, compass: t.compass }} stills={stills} clocks={clocks} />
      <SkylineSelector locale={locale} t={{ skyline, emirates: t.emirates }} />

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

      {/* 03 Collection (Stage 3) */}
      <section aria-labelledby="collection-title" className="frame pb-24 md:pb-36">
        <SectionHead number={collection.number} label={collection.label} id="collection-title" />
        <p className="mt-10 text-small text-muted">{collection.note}</p>
      </section>
    </>
  );
}
