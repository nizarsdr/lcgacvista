import Link from "next/link";
import { Mark } from "@/components/brand/Mark";
import { Crosshair } from "@/components/grid/Crosshair";
import { site } from "@/content/site";
import type { Dictionary } from "@/content/dictionaries/en";
import { href, type Locale } from "@/lib/i18n";
import { LocalClock } from "./LocalClock";
import { navItems } from "./navItems";

/**
 * Footer: offices with live local time, index, legal links, regulatory line,
 * disclaimer and an oversized wordmark set to the full frame width.
 *
 * Legal links open as modals in Stage 5; until then they point at in-page anchors.
 */
export function Footer({ locale, t }: { locale: Locale; t: Pick<Dictionary, "footer" | "nav"> }) {
  const f = t.footer;
  const year = new Date().getFullYear();

  return (
    <footer className="theme-dark relative overflow-hidden">
      <div className="frame pt-16 md:pt-24">
        <div className="relative border-t border-rule pt-8">
          <Crosshair className="-top-[6px] -start-[5px]" />
          <Crosshair className="-top-[6px] -end-[5px]" />

          <div className="grid-12 gap-y-12">
            {/* Offices */}
            <section className="col-span-4 md:col-span-6 lg:col-span-5" aria-labelledby="f-offices">
              <h2 id="f-offices" className="label mb-6 text-steel">
                {f.offices}
              </h2>
              <div className="grid grid-cols-2 gap-x-[var(--gutter)] gap-y-8">
                {site.offices.map((o) => (
                  <div key={o.id}>
                    <div className="flex items-baseline justify-between gap-3 border-b border-rule pb-2">
                      <span className="text-lead">{o.city}</span>
                      <LocalClock timeZone={o.timeZone} className="text-steel" />
                    </div>
                    <address className="mt-3 text-small not-italic text-white/80">
                      {/* <bdi> isolates Latin lines so brackets and postcodes keep their order on Arabic pages. */}
                      {[o.entity, ...o.address].map((line) => (
                        <span key={line} className="block">
                          <bdi lang="en">{line}</bdi>
                        </span>
                      ))}
                    </address>
                    <span className="mono mt-3 block text-steel" lang="en" dir="ltr">
                      {o.coords}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Index */}
            <nav className="col-span-2 md:col-span-3 lg:col-start-8 lg:col-span-2" aria-labelledby="f-index">
              <h2 id="f-index" className="label mb-6 text-steel">
                {f.sitemap}
              </h2>
              <ul className="space-y-2 text-small">
                {navItems.map((item) => (
                  <li key={item.key}>
                    <Link href={href(locale, item.path)} className="link-wipe">
                      {t.nav[item.key]}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Legal */}
            <nav className="col-span-2 md:col-span-3 lg:col-span-3" aria-labelledby="f-legal">
              <h2 id="f-legal" className="label mb-6 text-steel">
                {f.legal}
              </h2>
              <ul className="space-y-2 text-small">
                {(["imprint", "privacy", "terms", "cookies"] as const).map((k) => (
                  <li key={k}>
                    <a href={`#${k}`} className="link-wipe">
                      {f[k]}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Regulatory line (placeholders: see content/site.ts) */}
          <dl className="mt-16 grid-12 gap-y-4 border-t border-rule pt-5 text-small">
            {(
              [
                [f.brokerageLicence, site.regulatory.brokerageLicence],
                [f.reraOrn, site.regulatory.reraOrn],
                [f.tradeLicence, site.regulatory.tradeLicence],
              ] as const
            ).map(([k, v]) => (
              <div key={k} className="col-span-4 md:col-span-4">
                <dt className="label text-steel">{k}</dt>
                <dd className="mono mt-1 text-white/80" lang="en">
                  {v}
                </dd>
              </div>
            ))}
          </dl>

          <p className="mt-10 max-w-[68ch] text-small text-white/70">{f.disclaimer}</p>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-rule py-5 text-small">
            <span>
              <bdi lang="en">© {year} LegaC Vista Properties.</bdi> {f.rights}
            </span>
            <a href={site.group.url} className="link-wipe" rel="noopener">
              {f.group}
            </a>
          </div>
        </div>
      </div>

      {/* Oversized wordmark: sized in vw to span the frame; decorative, the name is announced above. */}
      <div aria-hidden="true" dir="ltr" lang="en" className="frame flex items-end gap-[2vw] pb-[3vw] pt-6 text-white">
        <Mark className="h-[11vw] w-[8.25vw] shrink-0 max-h-[17rem] max-w-[12.75rem]" weight={0.9} />
        <span
          className="display block whitespace-nowrap leading-[0.78] min-[2560px]:text-[22rem]"
          style={{ fontSize: "min(13.9vw, 22.5rem)", letterSpacing: "-0.01em", fontWeight: 300 }}
        >
          LEGAC VISTA
        </span>
      </div>
    </footer>
  );
}
