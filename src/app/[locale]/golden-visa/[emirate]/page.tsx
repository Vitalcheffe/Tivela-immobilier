import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { universePages } from '@/lib/search-universe/catalog';
import { UniverseRoute, universeMetadataFor } from '@/lib/search-universe/resolve';

export const dynamicParams = false;

export function generateStaticParams() {
  return universePages()
    .filter((page) => /\/(fr|en)\/golden-visa\//.test(page.slug))
    .map((page) => ({ locale: page.lang, emirate: page.slug.split('/')[3] }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; emirate: string }> }): Promise<Metadata> {
  const { locale, emirate } = await params;
  return universeMetadataFor(locale, `/golden-visa/${emirate}`);
}

export default async function GoldenVisaEmiratePage({ params }: { params: Promise<{ locale: string; emirate: string }> }) {
  const { locale, emirate } = await params;
  setRequestLocale(locale);
  return <UniverseRoute locale={locale} path={`/golden-visa/${emirate}`} />;
}
