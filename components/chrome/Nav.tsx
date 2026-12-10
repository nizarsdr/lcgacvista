"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { href, type Locale } from "@/lib/i18n";
import type { Dictionary } from "@/content/dictionaries/en";
import { LocaleSwitch } from "./LocaleSwitch";
import { navItems } from "./navItems";

type NavProps = {
  locale: Locale;
  t: Pick<Dictionary, "nav" | "a11y">;
};

/**
 * Fixed minimal bar: wordmark at the inline start, sections and language at the
 * inline end. Below 64rem the sections move into a full-screen navy overlay.
 * Everything uses logical properties, so the bar mirrors in Arabic.
 */
export function Nav({ locale, t }: NavProps) {
  const pathname = usePathname() ?? "";
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    toggleRef.current?.focus();
  }, []);

  // Close the overlay on route change.
  useEffect(() => setOpen(false), [pathname]);

  // While open: lock page scroll, close on Escape, keep Tab inside the dialog.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    const dialog = dialogRef.current;
    dialog?.querySelector<HTMLElement>("[data-autofocus]")?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return close();
      if (e.key !== "Tab" || !dialog) return;
      const focusables = dialog.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  const isActive = (path: string) => pathname.startsWith(href(locale, path));

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-rule bg-mist">
        <div className="frame flex h-[var(--nav-h)] items-center justify-between">
          <Link href={href(locale)} aria-label={t.a11y.home} className="text-navy">
            <Logo />
          </Link>

          <div className="flex items-center gap-8 xl:gap-10">
            <nav aria-label={t.a11y.primaryNav} className="hidden lg:block">
              <ul className="flex items-center gap-7 xl:gap-9">
                {navItems.map((item) => (
                  <li key={item.key}>
                    <Link
                      href={href(locale, item.path)}
                      aria-current={isActive(item.path) ? "page" : undefined}
                      className="label link-wipe"
                    >
                      {t.nav[item.key]}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <span aria-hidden="true" className="hidden h-4 w-px bg-rule-strong lg:block" />
            <LocaleSwitch locale={locale} label={t.a11y.language} className="hidden sm:flex" />

            <button
              ref={toggleRef}
              type="button"
              className="label flex min-h-11 items-center gap-3 lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen(true)}
            >
              <span>{t.nav.menu}</span>
              <span aria-hidden="true" className="flex w-5 flex-col gap-[5px]">
                <span className="h-px w-full bg-current" />
                <span className="h-px w-3/5 bg-current" />
              </span>
              <span className="sr-only">{t.a11y.openMenu}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile overlay: opens like a shutter from the top edge. */}
      <div
        ref={dialogRef}
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label={t.nav.menu}
        inert={!open}
        className={`theme-dark fixed inset-0 z-[60] flex flex-col transition-[clip-path] duration-[900ms] ease-vista lg:hidden ${
          open ? "[clip-path:inset(0_0_0_0)]" : "[clip-path:inset(0_0_100%_0)]"
        }`}
      >
        <div className="frame flex h-[var(--nav-h)] shrink-0 items-center justify-between border-b border-rule">
          <Link href={href(locale)} aria-label={t.a11y.home} onClick={() => setOpen(false)}>
            <Logo />
          </Link>
          <button type="button" data-autofocus className="label flex min-h-11 items-center gap-3" onClick={close}>
            <span>{t.nav.close}</span>
            <span aria-hidden="true" className="relative h-4 w-4">
              <span className="absolute inset-x-0 top-1/2 h-px rotate-45 bg-current" />
              <span className="absolute inset-x-0 top-1/2 h-px -rotate-45 bg-current" />
            </span>
            <span className="sr-only">{t.a11y.closeMenu}</span>
          </button>
        </div>

        <nav aria-label={t.a11y.primaryNav} className="frame flex flex-1 flex-col justify-center overflow-y-auto py-10">
          <ol>
            {navItems.map((item, i) => (
              <li
                key={item.key}
                className={`border-b border-rule transition-[opacity,transform] duration-[900ms] ease-vista ${
                  open ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
                }`}
                style={{ transitionDelay: open ? `${180 + i * 60}ms` : "0ms" }}
              >
                <Link
                  href={href(locale, item.path)}
                  aria-current={isActive(item.path) ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className="group flex items-baseline gap-5 py-4"
                >
                  <span className="mono text-steel" lang="en">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="display text-display-m group-hover:text-steel group-aria-[current=page]:text-steel">
                    {t.nav[item.key]}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </nav>

        <div className="frame flex shrink-0 items-center justify-between border-t border-rule py-5">
          <LocaleSwitch locale={locale} label={t.a11y.language} />
          <span className="mono text-steel" lang="en" dir="ltr">
            25.2048° N · 55.2708° E
          </span>
        </div>
      </div>
    </>
  );
}
