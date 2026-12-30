import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { buildMetadata } from '@/lib/seo';
import type { Locale } from '@/i18n/routing';
import { BrandIdentity } from './BrandIdentity';

const META = {
  fr: {
    title: 'Identité Tivela — monogramme et mouvement',
    description: 'Système d’identité Tivela : monogramme architectural encre sur ivoire, wordmark éditorial et animations fluides.'
  },
  en: {
    title: 'Tivela identity — monogram and motion',
    description: 'Tivela identity system: architectural ink-on-ivory monogram, editorial wordmark, and fluid motion.'
  },
  ar: {
    title: 'هوية تيڤيلا — المونوغرام والحركة',
    description: 'نظام هوية تيڤيلا: مونوغرام معماري بالحبر على العاج وشعار تحريري وحركة سلسة.'
  }
} as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const copy = META[(locale as Locale) in META ? (locale as Locale) : 'fr'];
  return buildMetadata({
    title: `${copy.title} — Tivela Immobilier`,
    description: copy.description,
    path: '/brand',
    locale: (locale as Locale) in META ? (locale as Locale) : 'fr'
  });
}

export default async function BrandPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const safeLocale = (locale === 'en' || locale === 'ar' ? locale : 'fr') as Locale;
  setRequestLocale(safeLocale);
  return <BrandIdentity locale={safeLocale} />;
}
