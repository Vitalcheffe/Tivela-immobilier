import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { universePages } from '@/lib/search-universe/catalog';
import { UniverseRoute, universeMetadataFor } from '@/lib/search-universe/resolve';

export const dynamicParams = false;

export function generateStaticParams() {
  return universePages()
    .filter((page) => page.slug.startsWith('/en/mortgage/'))
    .map((page) => ({ locale: 'en', slug: page.slug.split('/')[3] }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  return universeMetadataFor(locale, `/mortgage/${slug}`);
}

export default async function MortgageSlugPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  return <UniverseRoute locale={locale} path={`/mortgage/${slug}`} />;
}
