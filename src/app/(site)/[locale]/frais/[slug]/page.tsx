import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { universePages } from '@/lib/search-universe/catalog';
import { UniverseRoute, universeMetadataFor } from '@/lib/search-universe/resolve';

export const dynamicParams = false;

export function generateStaticParams() {
  return universePages()
    .filter((page) => page.slug.startsWith('/fr/frais/'))
    .map((page) => ({ locale: 'fr', slug: page.slug.split('/')[3] }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  return universeMetadataFor(locale, `/frais/${slug}`);
}

export default async function FraisSlugPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  return <UniverseRoute locale={locale} path={`/frais/${slug}`} />;
}
