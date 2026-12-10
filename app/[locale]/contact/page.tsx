import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StubPage } from "@/components/grid/StubPage";
import { getDictionary } from "@/content/dictionaries";
import { isLocale } from "@/lib/i18n";
import { alternates } from "@/lib/seo";

// Stage 1 placeholder: built out in a later stage.
export async function generateMetadata({ params }: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getDictionary(locale);
  return { title: t.nav.contact, alternates: alternates(locale, "/contact"), robots: { index: false } };
}

export default async function Page({ params }: PageProps<"/[locale]/contact">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getDictionary(locale);
  return <StubPage number="10" title={t.nav.contact} label={t.stub.label} body={t.stub.body} />;
}
