"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { LocalClock } from "@/components/chrome/LocalClock";
import type { Dictionary } from "@/content/dictionaries/en";
import { HERO_INTERVAL, type HeroStill } from "@/content/hero";
import type { Plate } from "@/content/plates";
import { bearingToPoint, bearingToPoint8, formatCoords, pad } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import { Tick } from "./Tick";

type HeroProps = {
  locale: Locale;
  t: Pick<Dictionary, "compass"> & { hero: Dictionary["home"]["hero"] };
  stills: (HeroStill & { image: Plate })[];
  clocks: { id: string; code: string; timeZone: string }[];
};

/**
 * 01 Hero: full-bleed stills crossfading slowly, the headline revealed line by
 * line through a mask, and the displayed property's reference, floor,
 * orientation and coordinates ticking in the corner.
 *
 * The slideshow advances when the active progress hairline finishes its CSS
 * animation, so pausing is just pausing that animation (WCAG 2.2.2). With
 * reduced motion it starts paused.
 */
export function Hero({ locale, t, stills, clocks }: HeroProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false); // load stills 2..n after the first
  const sectionRef = useRef<HTMLElement>(null);
  const h = t.hero;
  const still = stills[index]!;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
    const start = () => setReady(true);
    if (document.readyState === "complete") (idle ?? setTimeout)(start);
    else window.addEventListener("load", () => (idle ?? setTimeout)(start), { once: true });
  }, []);

  // Pause while the hero is off screen; saves work and keeps the plate in place.
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(!!e?.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const next = () => setIndex((i) => (i + 1) % stills.length);
  const running = !paused && visible && ready;
  const caption = `${still.community[locale]} · ${h.floor} ${still.floor} ${h.of} ${still.floors} · ${h.faces} ${t.compass[bearingToPoint8(still.orientation)]}`;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hero-title"
      aria-roledescription="carousel"
      className="theme-dark relative h-[82svh] min-h-[34rem] overflow-hidden lg:h-[calc(100svh-var(--nav-h)-var(--skyline-h))]"
    >
      {/* Stills */}
      <div className="absolute inset-0" aria-hidden="true">
        {stills.map((s, i) =>
          i === 0 || ready ? (
            <div
              key={s.plate}
              className={`hero-still absolute inset-0 ${i === index ? "is-active" : ""}`}
            >
              <Image
                src={s.image.src}
                alt=""
                fill
                sizes="100vw"
                quality={80}
                priority={i === 0}
                placeholder="blur"
                blurDataURL={s.image.blurDataURL}
                className="object-cover object-[50%_55%]"
              />
            </div>
          ) : null,
        )}
        {/* flat navy veil for legibility: no gradients */}
        <div className="absolute inset-0 bg-navy/30" />
      </div>

      <div className="frame relative flex h-full flex-col pb-5 pt-6 md:pb-6 md:pt-8">
        {/* Top row: section number, label, ticking data of the displayed property */}
        <div className="grid-12 items-start">
          <span className="mono col-span-1 text-steel" lang="en">01</span>
          <p className="label col-span-3 md:col-span-5">{h.label}</p>
          <dl className="col-span-4 mt-5 grid grid-cols-3 gap-x-4 gap-y-3 md:col-span-6 md:mt-0 md:grid-cols-4">
            <div>
              <dt className="label text-steel">{h.reference}</dt>
              <dd className="mono mt-1.5"><bdi lang="en"><Tick value={still.ref} /></bdi><span className="sr-only">{still.ref}</span></dd>
            </div>
            <div>
              <dt className="label text-steel">{h.floor}</dt>
              <dd className="mono mt-1.5"><bdi lang="en"><Tick value={`FL ${pad(still.floor)} / ${pad(still.floors)}`} /></bdi><span className="sr-only">{`${still.floor} / ${still.floors}`}</span></dd>
            </div>
            <div>
              <dt className="label text-steel">{h.orientation}</dt>
              <dd className="mono mt-1.5"><bdi lang="en"><Tick value={`${bearingToPoint(still.orientation).padEnd(3, " ")} ${pad(still.orientation, 3)}°`} /></bdi><span className="sr-only">{`${still.orientation}°`}</span></dd>
            </div>
            <div className="col-span-3 md:col-span-1">
              <dt className="label text-steel">{h.coordinates}</dt>
              <dd className="mono mt-1.5"><bdi lang="en" className="whitespace-pre"><Tick value={formatCoords(still.coords)} /></bdi><span className="sr-only">{formatCoords(still.coords)}</span></dd>
            </div>
          </dl>
        </div>

        {/* Headline and intro */}
        <div className="mt-auto">
          <h1 id="hero-title" className="display text-display-xl">
            {h.headline.map((line, i) => (
              <span key={line} className="reveal-line">
                <span style={{ "--i": i } as React.CSSProperties}>{line}</span>
              </span>
            ))}
          </h1>
          <div className="grid-12 mt-6 md:mt-10">
            <p className="reveal-fade col-span-4 text-lead md:col-span-5 md:col-start-8 lg:col-span-4 lg:col-start-9" style={{ "--i": 2 } as React.CSSProperties}>
              {h.intro}
            </p>
          </div>
        </div>

        {/* Caption bar: plate index and progress, caption, controls, local times */}
        <div className="reveal-fade mt-6 border-t border-rule pt-3 md:mt-10" style={{ "--i": 3 } as React.CSSProperties}>
          <div className="grid-12 items-center gap-y-3">
            <div className="col-span-4 flex items-center gap-4 md:col-span-3">
              <span className="mono text-steel" lang="en"><bdi>{pad(index + 1)} / {pad(stills.length)}</bdi></span>
              <ol className="flex flex-1 gap-1.5" aria-label={h.plate}>
                {stills.map((s, i) => (
                  <li key={s.plate} className="flex-1">
                    <button
                      type="button"
                      onClick={() => setIndex(i)}
                      aria-label={`${h.plate} ${i + 1}: ${s.community[locale]}`}
                      aria-current={i === index ? "true" : undefined}
                      className="group block w-full py-2.5"
                    >
                      <span className="relative block h-px w-full bg-white/25">
                        {i === index && (
                          <span
                            key={`${index}-${s.plate}`}
                            className="hero-progress absolute inset-0 origin-left bg-white rtl:origin-right"
                            style={{ animationDuration: `${HERO_INTERVAL}s`, animationPlayState: running ? "running" : "paused" }}
                            onAnimationEnd={next}
                          />
                        )}
                        {i < index && <span className="absolute inset-0 bg-white/60" />}
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
            <p className="col-span-4 text-small md:col-span-5" aria-live={running ? "off" : "polite"}>
              <span>{caption}</span>
              <span className="ms-3 text-steel">— {h.placeholderNote}</span>
            </p>
            <div className="col-span-4 flex items-center justify-between gap-6 md:col-span-4 md:justify-end">
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-pressed={paused}
                className="label link-wipe flex min-h-11 items-center gap-2"
              >
                <span aria-hidden="true" className="flex h-2.5 w-2.5 items-center justify-between">
                  {paused ? (
                    <svg viewBox="0 0 10 10" className="h-2.5 w-2.5 rtl:-scale-x-100"><path d="M1 0l8 5-8 5z" fill="currentColor" /></svg>
                  ) : (
                    <>
                      <span className="h-full w-px bg-current" />
                      <span className="h-full w-px bg-current" />
                    </>
                  )}
                </span>
                <span>{paused ? h.play : h.pause}</span>
              </button>
              <div className="flex gap-5" lang="en">
                {clocks.map((c) => (
                  <span key={c.id} className="mono flex gap-2">
                    <span className="text-steel">{c.code}</span>
                    <LocalClock timeZone={c.timeZone} />
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
