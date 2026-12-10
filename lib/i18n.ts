/**
 * Locale configuration. EN is the source language; AR mirrors the layout (RTL).
 * Add a locale here, add its dictionary in content/dictionaries, and every
 * route, hreflang tag and the switcher pick it up.
 */
export const locales = ["en", "ar"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const localeMeta: Record<Locale, { dir: "ltr" | "rtl"; label: string; name: string; htmlLang: string }> = {
  en: { dir: "ltr", label: "EN", name: "English", htmlLang: "en" },
  ar: { dir: "rtl", label: "عربي", name: "العربية", htmlLang: "ar" },
};

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (locales as readonly string[]).includes(value);
}

export function dirOf(locale: Locale) {
  return localeMeta[locale].dir;
}

/** Prefix an internal path with the locale: href("ar", "/collection") -> "/ar/collection". */
export function href(locale: Locale, path = "/") {
  const clean = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  return `/${locale}${clean}`;
}

/** Swap the locale segment of a pathname, keeping the rest of the route. */
export function switchLocalePath(pathname: string, to: Locale) {
  const parts = pathname.split("/");
  if (isLocale(parts[1])) parts[1] = to;
  else parts.splice(1, 0, to);
  return parts.join("/") || `/${to}`;
}
