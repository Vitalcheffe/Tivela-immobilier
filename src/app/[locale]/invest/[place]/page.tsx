import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { universePages } from '@/lib/search-universe/catalog';
import { UniverseRoute, universeMetadataFor } from '@/lib/search-universe/resolve';

export const dynamicParams = true;

export function generateStaticParams() {
  return universePages()
    .filter((page) => page.slug.startsWith('/en/invest/'))
    .map((page) => ({ locale: 'en', place: page.slug.split('/')[3] }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; place: string }> }): Promise<Metadata> {
  const { locale, place } = await params;
  return universeMetadataFor(locale, `/invest/${place}`);
}

export default async function InvestPlacePage({ params }: { params: Promise<{ locale: string; place: string }> }) {
  const { locale, place } = await params;
  setRequestLocale(locale);
  return <UniverseRoute locale={locale} path={`/invest/${place}`} />;
}
