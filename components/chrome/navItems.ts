import type { Dictionary } from "@/content/dictionaries/en";

/** Primary navigation order. Paths are locale-relative. */
export const navItems: { key: keyof Omit<Dictionary["nav"], "menu" | "close">; path: string }[] = [
  { key: "collection", path: "/collection" },
  { key: "communities", path: "/communities" },
  { key: "advisory", path: "/advisory" },
  { key: "about", path: "/about" },
  { key: "journal", path: "/journal" },
  { key: "contact", path: "/contact" },
];
