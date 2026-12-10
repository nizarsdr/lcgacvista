import type { Metadata } from "next";
import { site } from "@/content/site";
import { locales, localeMeta, type Locale } from "./i18n";

/** Canonical URL and hreflang alternates for a locale-relative path. */
export function alternates(locale: Locale, path = "") {
  const clean = path && !path.startsWith("/") ? `/${path}` : path;
  const languages: Record<string, string> = {};
  for (const l of locales) languages[localeMeta[l].htmlLang] = `${site.url}/${l}${clean}`;
  languages["x-default"] = `${site.url}/en${clean}`;
  return { canonical: `${site.url}/${locale}${clean}`, languages } satisfies Metadata["alternates"];
}
