import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { universePages } from '@/lib/search-universe/catalog';
import { UniverseRoute, universeMetadataFor } from '@/lib/search-universe/resolve';

export const dynamicParams = false;

export function generateStaticParams() {
  return universePages()
    .filter((page) => page.slug.startsWith('/fr/comparer/'))
    .map((page) => ({ locale: 'fr', pair: page.slug.split('/')[3] }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; pair: string }> }): Promise<Metadata> {
  const { locale, pair } = await params;
  return universeMetadataFor(locale, `/comparer/${pair}`);
}

export default async function ComparerPairPage({ params }: { params: Promise<{ locale: string; pair: string }> }) {
  const { locale, pair } = await params;
  setRequestLocale(locale);
  return <UniverseRoute locale={locale} path={`/comparer/${pair}`} />;
}
