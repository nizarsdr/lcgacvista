"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/content/dictionaries/en";
import type { Plate } from "@/content/plates";
import { pad } from "@/lib/format";

/**
 * Plates: a lead image and a row of secondary ones. Each opens a full-screen
 * lightbox on a native <dialog> (focus is trapped and Escape closes it for
 * free). Arrow keys step through; in Arabic the arrows follow reading order.
 */
export function Gallery({ plates, alt, refCode, t }: { plates: Plate[]; alt: string; refCode: string; t: Dictionary["property"]["plates"] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const [i, setI] = useState(0);
  const n = plates.length;

  const open = (k: number, el: HTMLButtonElement) => {
    opener.current = el;
    setI(k);
    dialog.current?.showModal();
  };
  const step = useCallback((dir: 1 | -1) => setI((k) => (k + dir + n) % n), [n]);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    const onKey = (e: KeyboardEvent) => {
      const rtl = document.documentElement.dir === "rtl";
      if (e.key === "ArrowRight") step(rtl ? -1 : 1);
      if (e.key === "ArrowLeft") step(rtl ? 1 : -1);
    };
    const onClose = () => opener.current?.focus();
    d.addEventListener("keydown", onKey);
    d.addEventListener("close", onClose);
    return () => {
      d.removeEventListener("keydown", onKey);
      d.removeEventListener("close", onClose);
    };
  }, [step]);

  const label = (k: number) => t.open.replace("{n}", String(k + 1)).replace("{total}", String(n));
  const current = plates[i];

  return (
    <>
      <ul className="grid grid-cols-2 gap-[var(--gutter)] md:grid-cols-3">
        {plates.map((p, k) => (
          <li key={k} className={k === 0 ? "col-span-2 md:col-span-3" : ""}>
            <button type="button" onClick={(e) => open(k, e.currentTarget)} className="group relative block w-full overflow-hidden bg-navy" aria-label={label(k)}>
              <span className={`relative block ${k === 0 ? "aspect-[16/9]" : "aspect-[3/2]"}`}>
                <Image
                  src={p.src}
                  alt=""
                  fill
                  sizes={k === 0 ? "(min-width: 64rem) 66vw, 100vw" : "(min-width: 64rem) 22vw, 50vw"}
                  placeholder="blur"
                  blurDataURL={p.blurDataURL}
                  className="object-cover transition-transform duration-[1400ms] ease-vista group-hover:scale-[1.02]"
                />
              </span>
              <span className="mono absolute bottom-3 start-3 text-white" lang="en">
                <bdi>{pad(k + 1)} / {pad(n)}</bdi>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <dialog ref={dialog} className="lightbox" aria-label={t.dialog}>
        <div className="flex h-full flex-col">
          <div className="frame flex h-16 shrink-0 items-center justify-between">
            <span className="mono" lang="en"><bdi>{refCode} · {pad(i + 1)} / {pad(n)}</bdi></span>
            <button type="button" onClick={() => dialog.current?.close()} className="label link-wipe" autoFocus>
              {t.close}
            </button>
          </div>
          <div className="relative min-h-0 flex-1">
            {current && (
              <Image key={i} src={current.src} alt={`${alt} — ${pad(i + 1)}`} fill sizes="100vw" className="object-contain" placeholder="blur" blurDataURL={current.blurDataURL} />
            )}
          </div>
          <div className="frame flex h-16 shrink-0 items-center justify-between border-t border-rule-inverse">
            <button type="button" onClick={() => step(-1)} className="label link-wipe" aria-label={t.prev}>
              <span aria-hidden="true" className="inline-block rtl:-scale-x-100">←</span> {t.prev}
            </button>
            <button type="button" onClick={() => step(1)} className="label link-wipe" aria-label={t.next}>
              {t.next} <span aria-hidden="true" className="inline-block rtl:-scale-x-100">→</span>
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
