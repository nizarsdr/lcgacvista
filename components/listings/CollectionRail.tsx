"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Magnetic } from "@/components/motion/Magnetic";
import type { Dictionary } from "@/content/dictionaries/en";
import { plate } from "@/content/plates";
import { pad } from "@/lib/format";
import { href, type Locale } from "@/lib/i18n";
import { refToSlug } from "@/lib/listings";
import { view } from "@/lib/listingView";
import type { Property } from "@/lib/types";

gsap.registerPlugin(ScrollTrigger);

type Props = {
  locale: Locale;
  items: Property[];
  t: { listing: Dictionary["listing"]; collection: Dictionary["home"]["collection"] };
};

/**
 * Horizontal "Collection": on desktop the section pins and vertical scroll
 * drives the rail sideways (mirrored in Arabic). On touch screens and for
 * reduced motion it is a native horizontal scroller with snap points.
 * Each panel is a compact data sheet: plate, reference, four ruled rows.
 */
export function CollectionRail({ locale, items, t }: Props) {
  const section = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [current, setCurrent] = useState(1);
  const L = t.listing;

  useEffect(() => {
    const el = section.current;
    const tr = track.current;
    if (!el || !tr) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 64rem) and (prefers-reduced-motion: no-preference)", () => {
      const rtl = document.documentElement.dir === "rtl";
      const distance = () => Math.max(0, tr.scrollWidth - tr.clientWidth);
      const tween = gsap.to(tr, {
        x: () => (rtl ? distance() : -distance()),
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top top+=64",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`;
            setCurrent(Math.min(items.length + 1, 1 + Math.round(self.progress * items.length)));
          },
        },
      });
      return () => tween.kill();
    });
    return () => mm.revert();
  }, [items.length]);

  // Native scroller (mobile / reduced motion): track position for the counter.
  const onNativeScroll = (e: React.UIEvent<HTMLUListElement>) => {
    const tr = e.currentTarget;
    const max = tr.scrollWidth - tr.clientWidth;
    const p = max > 0 ? Math.abs(tr.scrollLeft) / max : 0;
    if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    setCurrent(Math.min(items.length + 1, 1 + Math.round(p * items.length)));
  };

  return (
    <div ref={section} className="flex flex-col justify-center overflow-hidden py-10 lg:h-[calc(100svh-var(--nav-h))] lg:py-8">
      <ul
        ref={track}
        onScroll={onNativeScroll}
        className="rail-track flex snap-x snap-mandatory scroll-px-[var(--margin)] gap-[var(--gutter)] overflow-x-auto px-[var(--margin)] pb-2 [scrollbar-width:none] lg:snap-none lg:overflow-visible"
      >
        {items.map((p, i) => {
          const v = view(p, L, locale);
          const img = plate(p.plates.main);
          return (
            <li key={p.ref} className="w-[82vw] shrink-0 snap-start sm:w-[60vw] lg:w-[min(46vw,52rem)]">
              <Link href={href(locale, `/property/${refToSlug(p.ref)}`)} className="group block">
                <div className="relative aspect-[3/2] overflow-hidden bg-navy">
                  <Image
                    src={img.src}
                    alt={p.title[locale]}
                    fill
                    sizes="(min-width: 64rem) 46vw, 82vw"
                    placeholder="blur"
                    blurDataURL={img.blurDataURL}
                    className="object-cover transition-transform duration-[1400ms] ease-vista group-hover:scale-[1.03]"
                  />
                  {/* hairline-framed caption */}
                  <div className="absolute inset-x-3 bottom-3 flex items-center justify-between border border-white/40 px-3 py-2 text-white">
                    <span className="mono" lang="en"><bdi>{p.ref}</bdi></span>
                    <span className="mono" lang="en"><bdi>{pad(i + 1)} / {pad(items.length)}</bdi></span>
                  </div>
                </div>
                <div className="mt-4 flex items-baseline justify-between gap-4">
                  <h3 className="text-lead">{p.title[locale]}</h3>
                  <span className="label shrink-0 text-muted">{v.status}</span>
                </div>
                <dl className="mt-3 grid grid-cols-2 text-small md:grid-cols-4">
                  {(
                    [
                      [L.community, v.community, false],
                      [L.floor, v.floor, true],
                      [L.size, v.sqft, true],
                      [L.price, v.price, true],
                    ] as const
                  ).map(([k, val, latin]) => (
                    <div key={k} className="border-t border-rule py-2 pe-3">
                      <dt className="label text-muted">{k}</dt>
                      <dd className={`mt-1 ${latin ? "mono text-[0.8125rem]" : ""}`}>{latin ? <bdi lang="en">{val}</bdi> : val}</dd>
                    </div>
                  ))}
                </dl>
              </Link>
            </li>
          );
        })}
        {/* Closing panel: the full index */}
        <li className="flex w-[70vw] shrink-0 snap-start items-center sm:w-[44vw] lg:w-[28vw]">
          <div className="w-full border-s border-rule ps-[var(--gutter)]">
            <p className="label text-muted">{t.collection.label}</p>
            <Magnetic className="mt-6">
              <Link href={href(locale, "/collection")} className="btn-line text-lead">
                <span>{t.collection.viewAll}</span>
                <span aria-hidden="true" className="rtl:-scale-x-100">→</span>
              </Link>
            </Magnetic>
          </div>
        </li>
      </ul>

      {/* progress */}
      <div className="frame mt-8 flex items-center gap-5" aria-hidden="true">
        <span className="mono text-muted" lang="en"><bdi>{pad(Math.min(current, items.length))} / {pad(items.length)}</bdi></span>
        <span className="relative h-px flex-1 bg-rule">
          <span ref={bar} className="absolute inset-0 origin-left bg-navy rtl:origin-right" style={{ transform: "scaleX(0)" }} />
        </span>
        <span className="label text-muted">{t.collection.scrollHint}</span>
      </div>
    </div>
  );
}
