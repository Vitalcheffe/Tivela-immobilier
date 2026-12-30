import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { CompareExperience } from '@/components/market/CompareExperience';
import { getMarketZones, toZoneMedian } from '@/lib/data';
import { buildMetadata } from '@/lib/seo';
import type { Locale } from '@/i18n/routing';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as Locale;
  const title = loc === 'en' ? 'Compare market zones' : loc === 'ar' ? 'مقارنة مناطق السوق' : 'Comparer des zones de marché';
  return buildMetadata({ title, description: title, path: '/marche/comparer', locale: loc });
}

export default async function CompareZonesPage({
  params,
  searchParams
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ a?: string; b?: string; c?: string }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  setRequestLocale(locale);
  const zones = (await getMarketZones()).map(toZoneMedian);
  return <CompareExperience zones={zones} initial={[query.a ?? '', query.b ?? '', query.c ?? '']} />;
}
