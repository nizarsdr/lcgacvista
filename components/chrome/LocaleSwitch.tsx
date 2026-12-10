"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, localeMeta, switchLocalePath, type Locale } from "@/lib/i18n";

/**
 * EN / عربي switcher. Keeps the current route and remembers the choice in a
 * functional cookie (lvp-locale, 1 year), which the proxy reads on the next
 * visit to "/". Disclosed in the cookie policy as strictly necessary.
 */
export function LocaleSwitch({ locale, label, className = "" }: { locale: Locale; label: string; className?: string }) {
  const pathname = usePathname() ?? `/${locale}`;

  return (
    <nav aria-label={label} className={`flex items-center gap-3 ${className}`}>
      {locales.map((l, i) => {
        const active = l === locale;
        return (
          <span key={l} className="flex items-center gap-3">
            {i > 0 && (
              <span aria-hidden="true" className="h-3 w-px bg-current opacity-40" />
            )}
            <Link
              href={switchLocalePath(pathname, l)}
              hrefLang={localeMeta[l].htmlLang}
              lang={localeMeta[l].htmlLang}
              aria-current={active ? "true" : undefined}
              onClick={() => {
                document.cookie = `lvp-locale=${l}; path=/; max-age=31536000; samesite=lax`;
              }}
              className={`label link-wipe ${active ? "" : "opacity-60 hover:opacity-100"}`}
            >
              <span aria-hidden="true">{localeMeta[l].label}</span>
              <span className="sr-only">{localeMeta[l].name}</span>
            </Link>
          </span>
        );
      })}
    </nav>
  );
}
