import "server-only";
import type { Locale } from "@/lib/i18n";
import type { Dictionary } from "./en";

/** Dictionaries load on the server only; pages pass the slices they need to client components. */
const loaders: Record<Locale, () => Promise<Dictionary>> = {
  en: () => import("./en").then((m) => m.default),
  ar: () => import("./ar").then((m) => m.default),
};

export function getDictionary(locale: Locale) {
  return loaders[locale]();
}

export type { Dictionary };
