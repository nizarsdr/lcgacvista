import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StubPage } from "@/components/grid/StubPage";
import { getDictionary } from "@/content/dictionaries";
import { isLocale } from "@/lib/i18n";
import { alternates } from "@/lib/seo";

// Stage 1 placeholder: built out in a later stage.
export async function generateMetadata({ params }: PageProps<"/[locale]/collection">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getDictionary(locale);
  return { title: t.nav.collection, alternates: alternates(locale, "/collection"), robots: { index: false } };
}

export default async function Page({ params }: PageProps<"/[locale]/collection">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getDictionary(locale);
  return <StubPage number="03" title={t.nav.collection} label={t.stub.label} body={t.stub.body} />;
}
