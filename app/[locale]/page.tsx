import { notFound } from "next/navigation";
import { Crosshair } from "@/components/grid/Crosshair";
import { SectionHead } from "@/components/grid/SectionHead";
import { getDictionary } from "@/content/dictionaries";
import { isLocale } from "@/lib/i18n";

/**
 * Home. Stage 1 sets the static typographic frame; Stage 2 replaces the hero
 * with crossfading stills, the masked headline, the ruler and the skyline.
 */
export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getDictionary(locale);
  const { hero, approach, collection } = t.home;

  return (
    <>
      {/* 01 Hero (static frame) */}
      <section aria-labelledby="hero-title" className="frame relative flex min-h-[calc(100svh-var(--nav-h))] flex-col pb-10 pt-8 md:pb-14">
        <div className="grid-12 items-start">
          <span className="mono col-span-1 text-muted" lang="en">
            01
          </span>
          <p className="label col-span-3 md:col-span-6">{hero.label}</p>
          <dl
            className="mono col-span-4 mt-6 grid grid-cols-3 gap-x-4 text-muted md:col-span-5 md:mt-0 md:text-end"
            lang="en"
          >
            {/* PLACEHOLDER: data of the displayed property; Stage 2 ties it to the active still. */}
            <div><dt className="sr-only">Reference</dt><dd><bdi>LVP-0107</bdi></dd></div>
            <div><dt className="sr-only">Floor</dt><dd><bdi>FL 64 / 78</bdi></dd></div>
            <div><dt className="sr-only">Orientation</dt><dd><bdi>NW 315°</bdi></dd></div>
          </dl>
        </div>

        <div className="mt-auto">
          <h1 id="hero-title" className="display text-display-xl">
            {hero.headline.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h1>
          <div className="grid-12 mt-10 md:mt-14">
            <p className="col-span-4 text-lead md:col-span-5 md:col-start-8 lg:col-span-4 lg:col-start-9">{hero.intro}</p>
          </div>
        </div>
        <Crosshair className="bottom-0 start-[var(--margin)] -mb-[6px] -ms-[5px]" />
        <Crosshair className="bottom-0 end-[var(--margin)] -mb-[6px] -me-[5px]" />
      </section>

      {/* 02 Approach */}
      <section aria-labelledby="approach-title" className="frame py-20 md:py-32">
        <SectionHead number={approach.number} label={approach.label} id="approach-title" />
        <div className="grid-12 mt-12 md:mt-20">
          <p className="display col-span-4 text-display-m md:col-span-10 md:col-start-2 lg:col-span-8 lg:col-start-2">
            {approach.manifesto}
          </p>
        </div>
        <ol className="grid-12 mt-16 gap-y-10 md:mt-28">
          {approach.principles.map((p, i) => (
            <li key={p.title} className="relative col-span-4 border-s border-rule ps-5 md:ps-6">
              <span className="mono block text-muted" lang="en">
                {approach.number}.{i + 1}
              </span>
              <h3 className="mt-8 text-lead font-normal md:mt-14">{p.title}</h3>
              <p className="mt-3 max-w-[38ch] text-small text-muted">{p.body}</p>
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
