import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { Mark } from "@/components/brand/Mark";
import { SectionHead } from "@/components/grid/SectionHead";
import { getDictionary } from "@/content/dictionaries";
import { isLocale } from "@/lib/i18n";

/** Internal design-system reference: palette, type, marks, grid. Not indexed, not linked. */
export async function generateMetadata({ params }: PageProps<"/[locale]/system">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getDictionary(locale);
  return { title: t.system.title, robots: { index: false, follow: false } };
}

const palette = [
  { name: "Navy", token: "navy", hex: "#141C2B", use: "Text, dark sections", cls: "bg-navy" },
  { name: "Navy 2", token: "navy-2", hex: "#2A3F5A", use: "Hairlines, UI, secondary text", cls: "bg-navy-2" },
  { name: "White", token: "white", hex: "#FFFFFF", use: "Type on navy, surfaces", cls: "bg-white" },
  { name: "Mist", token: "mist", hex: "#F4F6F8", use: "Main light ground", cls: "bg-mist" },
  { name: "Steel", token: "steel", hex: "#9DB4CF", use: "Signal accent only: hover, active, pins, live", cls: "bg-steel" },
];

export default async function SystemPage({ params }: PageProps<"/[locale]/system">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getDictionary(locale);
  const s = t.system;

  return (
    <div className="frame py-16 md:py-24">
      <h1 className="display text-display-l">{s.title}</h1>
      <p className="mt-6 max-w-[52ch] text-lead text-muted">{s.intro}</p>

      <section className="mt-20" aria-labelledby="sys-palette">
        <SectionHead number="A" label={s.palette} id="sys-palette" />
        <ul className="grid-12 mt-10 gap-y-8">
          {palette.map((c) => (
            <li key={c.token} className="col-span-2 md:col-span-4 lg:col-span-2">
              <div className={`aspect-[4/5] border border-rule ${c.cls}`} />
              <div className="mt-3 flex justify-between border-b border-rule pb-2" lang="en">
                <span className="text-small">{c.name}</span>
                <span className="mono text-muted">{c.hex}</span>
              </div>
              <p className="mt-2 text-small text-muted" lang="en">{c.use}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-24" aria-labelledby="sys-type">
        <SectionHead number="B" label={s.type} id="sys-type" />
        <div className="mt-10 space-y-10">
          {[
            ["Display XL", "text-display-xl display"],
            ["Display L", "text-display-l display"],
            ["Display M", "text-display-m display"],
            ["Lead", "text-lead"],
            ["Body", "text-body"],
          ].map(([name, cls]) => (
            <div key={name} className="grid-12 items-baseline border-b border-rule pb-6">
              <span className="label col-span-4 mb-3 text-muted md:col-span-2 md:mb-0" lang="en">{name}</span>
              <p className={`col-span-4 md:col-span-10 ${cls}`}>{s.sample}</p>
            </div>
          ))}
          <div className="grid-12 items-baseline border-b border-rule pb-6">
            <span className="label col-span-4 mb-3 text-muted md:col-span-2 md:mb-0" lang="en">Label</span>
            <p className="label col-span-4 md:col-span-10">{t.nav.collection} · {t.nav.advisory}</p>
          </div>
          <div className="grid-12 items-baseline border-b border-rule pb-6">
            <span className="label col-span-4 mb-3 text-muted md:col-span-2 md:mb-0" lang="en">Mono</span>
            <p className="mono col-span-4 md:col-span-10" lang="en" dir="ltr">LVP-0107 · FL 64/78 · 25.1972° N 55.2744° E · 2,184 sq ft · 202.9 m²</p>
          </div>
          <div className="grid-12 items-baseline pb-6">
            <span className="label col-span-4 mb-3 text-muted md:col-span-2 md:mb-0" lang="en">Tabular</span>
            <p className="col-span-4 text-display-m display md:col-span-10" lang="en" dir="ltr">0123456789 · 1,111 · 8,808</p>
          </div>
        </div>
      </section>

      <section className="mt-24" aria-labelledby="sys-marks">
        <SectionHead number="C" label={s.marks} id="sys-marks" />
        <div className="grid-12 mt-10 gap-y-[var(--gutter)]">
          <div className="col-span-4 flex aspect-[16/9] items-center justify-center border border-rule bg-white text-navy md:col-span-6">
            <Logo size="lg" />
          </div>
          <div className="theme-dark col-span-4 flex aspect-[16/9] items-center justify-center md:col-span-6">
            <Logo size="lg" />
          </div>
          <div className="col-span-2 flex aspect-square items-center justify-center border border-rule md:col-span-3">
            <Mark className="h-24 w-[4.5rem]" />
          </div>
          <div className="theme-dark col-span-2 flex aspect-square items-center justify-center md:col-span-3">
            <Mark className="h-24 w-[4.5rem]" />
          </div>
        </div>
      </section>

      <section className="mt-24" aria-labelledby="sys-grid">
        <SectionHead number="D" label={s.grid} id="sys-grid" />
        <div className="grid-12 mt-10 h-40">
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} className={`flex items-end border-x border-rule bg-white p-2 ${i >= 4 ? "hidden md:flex" : ""}`}>
              <span className="mono text-muted" lang="en">{String(i + 1).padStart(2, "0")}</span>
            </div>
          ))}
        </div>
        <p className="mt-4 text-small text-muted" lang="en">Shift + G overlays the grid on any page.</p>
      </section>
    </div>
  );
}
