import localFont from "next/font/local";

/**
 * Self-hosted fonts (SIL OFL, licences in app/fonts/). No third-party requests.
 *
 * Neue Haas Grotesk is the specified face but needs a commercial licence. When the
 * files are licensed, add them here as a fourth localFont and put that variable
 * first in --font-sans (app/globals.css). Inter Tight is the stand-in.
 */
export const latin = localFont({
  src: "../app/fonts/inter-tight-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-latin",
  display: "swap",
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
});

/** Arabic: IBM Plex Sans Arabic, limited to the Arabic ranges so Latin falls through to the grotesk. */
export const arabic = localFont({
  src: [
    { path: "../app/fonts/ibm-plex-sans-arabic-arabic-300-normal.woff2", weight: "300" },
    { path: "../app/fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2", weight: "400" },
    { path: "../app/fonts/ibm-plex-sans-arabic-arabic-500-normal.woff2", weight: "500" },
  ],
  variable: "--font-arabic",
  display: "swap",
  preload: false, // only fetched where Arabic text appears
  declarations: [
    {
      prop: "unicode-range",
      value: "U+0600-06FF, U+0750-077F, U+0870-08FF, U+FB50-FDFF, U+FE70-FEFF, U+200C-200E, U+2010-2011, U+204F, U+2E41",
    },
  ],
  // No metric fallback here: an Arial fallback would also catch Latin glyphs on
  // Arabic pages. System Arabic fallbacks sit at the end of --font-sans instead.
  adjustFontFallback: false,
});

export const mono = localFont({
  src: "../app/fonts/ibm-plex-mono-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-mono-src",
  display: "swap",
  preload: false,
  fallback: ["ui-monospace", "Menlo", "monospace"],
});
