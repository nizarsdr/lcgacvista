import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { Footer } from "@/components/chrome/Footer";
import { Nav } from "@/components/chrome/Nav";
import { Cursor } from "@/components/chrome/Cursor";
import { Grain } from "@/components/chrome/Grain";
import { ScaleRuler } from "@/components/chrome/ScaleRuler";
import { ScrollProgress } from "@/components/chrome/ScrollProgress";
import { GridOverlay } from "@/components/grid/GridOverlay";
import { introScript, Preloader } from "@/components/hero/Preloader";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { getDictionary } from "@/content/dictionaries";
import { site } from "@/content/site";
import { arabic, latin, mono } from "@/lib/fonts";
import { dirOf, isLocale, localeMeta, locales } from "@/lib/i18n";
import { alternates } from "@/lib/seo";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

// Only /en and /ar exist; anything else is a 404.
export const dynamicParams = false;

export const viewport: Viewport = {
  themeColor: "#141C2B",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getDictionary(locale);
  return {
    metadataBase: new URL(site.url),
    title: { default: t.meta.title, template: t.meta.titleTemplate },
    description: t.meta.description,
    alternates: alternates(locale),
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: locale === "ar" ? "ar_AE" : "en_GB",
      title: t.meta.title,
      description: t.meta.description,
    },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getDictionary(locale);

  return (
    <html
      lang={localeMeta[locale].htmlLang}
      dir={dirOf(locale)}
      className={`${latin.variable} ${arabic.variable} ${mono.variable}`}
      suppressHydrationWarning /* the intro script adds a class before hydration */
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body>
        <Preloader />
        <a href="#main" className="sr-only-focusable label fixed start-4 top-4 z-[100] bg-navy px-4 py-3 text-white">
          {t.a11y.skip}
        </a>
        <Nav locale={locale} t={{ nav: t.nav, a11y: t.a11y }} />
        <main id="main" tabIndex={-1} className="pt-[var(--nav-h)] outline-none">
          {children}
        </main>
        <Footer locale={locale} t={{ footer: t.footer, nav: t.nav }} />
        <ScrollProgress />
        <ScaleRuler label={t.ruler.label} floorLabel={t.ruler.floor} />
        <Cursor />
        <Grain />
        <SmoothScroll />
        <GridOverlay />
      </body>
    </html>
  );
}
