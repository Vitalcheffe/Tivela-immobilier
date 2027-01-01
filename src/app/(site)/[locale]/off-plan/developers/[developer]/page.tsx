import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { universePages } from '@/lib/search-universe/catalog';
import { UniverseRoute, universeMetadataFor } from '@/lib/search-universe/resolve';

export const dynamicParams = false;

export function generateStaticParams() {
  return universePages()
    .filter((page) => page.slug.startsWith('/en/off-plan/developers/'))
    .map((page) => ({ locale: 'en', developer: page.slug.split('/')[4] }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; developer: string }> }): Promise<Metadata> {
  const { locale, developer } = await params;
  return universeMetadataFor(locale, `/off-plan/developers/${developer}`);
}

export default async function OffPlanDeveloperPage({ params }: { params: Promise<{ locale: string; developer: string }> }) {
  const { locale, developer } = await params;
  setRequestLocale(locale);
  return <UniverseRoute locale={locale} path={`/off-plan/developers/${developer}`} />;
}
