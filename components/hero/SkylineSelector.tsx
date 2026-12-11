"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/content/dictionaries/en";
import { skylines, type EmirateId } from "@/content/skylines";
import { href, type Locale } from "@/lib/i18n";

/**
 * Region selector: three fine-line skylines that draw themselves when the band
 * enters the viewport. Each one opens the collection filtered to its emirate.
 * Hovering or focusing one sets the other two back.
 */
export function SkylineSelector({
  locale,
  t,
  counts,
}: {
  locale: Locale;
  counts: Record<EmirateId, number>;
  t: Pick<Dictionary, "emirates"> & { skyline: Dictionary["home"]["skyline"] };
}) {
  const ref = useRef<HTMLElement>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setDrawn(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const ids = Object.keys(skylines) as EmirateId[];

  return (
    <nav
      ref={ref}
      aria-label={t.skyline.label}
      className={`skyline border-b border-rule bg-mist lg:h-[var(--skyline-h)] ${drawn ? "is-drawn" : ""}`}
    >
      <div className="frame grid h-full grid-cols-3 gap-x-[var(--gutter)] md:grid-cols-12">
        <p className="label col-span-3 pt-5 text-muted md:col-span-12 lg:hidden">{t.skyline.label}</p>
        {ids.map((id, col) => (
          <Link
            key={id}
            href={`${href(locale, "/collection")}?emirate=${id}`}
            className="skyline-item group relative col-span-1 flex flex-col justify-end pb-4 pt-5 md:col-span-4"
          >
            <svg
              viewBox="0 0 480 160"
              className="h-auto w-full max-h-[5.75rem] text-navy"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              aria-hidden="true"
              preserveAspectRatio="xMidYMax meet"
            >
              {skylines[id].paths.map((d, i) => (
                <path
                  key={i}
                  d={d}
                  pathLength={1}
                  vectorEffect="non-scaling-stroke"
                  style={{ "--d": `${col * 180 + i * 110}ms` } as React.CSSProperties}
                />
              ))}
            </svg>
            <span className="mt-3 flex flex-wrap items-baseline justify-between gap-x-3 border-t border-rule pt-2">
              <span className="text-small md:text-body">{t.emirates[id]}</span>
              <span className="mono hidden text-muted sm:inline">
                {t.skyline.count.replace("{n}", String(counts[id]).padStart(2, "0"))}
              </span>
            </span>
            <span className="mono mt-1 hidden text-muted md:block"><bdi lang="en">{skylines[id].coords}</bdi></span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
