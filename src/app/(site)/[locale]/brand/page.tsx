import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { setRequestLocale } from 'next-intl/server';
import { BrandShowcase } from '@/components/brand/BrandShowcase';
import { buildMetadata } from '@/lib/seo';
import type { Locale } from '@/i18n/routing';

const cormorant = localFont({
  src: [
    { path: '../../../../fonts/CormorantGaramond-400.ttf', weight: '400', style: 'normal' },
    { path: '../../../../fonts/CormorantGaramond-500.ttf', weight: '500', style: 'normal' },
    { path: '../../../../fonts/CormorantGaramond-600.ttf', weight: '600', style: 'normal' }
  ],
  display: 'swap'
});

const META = {
  fr: {
    title: 'Identité Tivela — monogramme et mouvement',
    description: 'Système d’identité Tivela : monogramme architectural, wordmark éditorial et animations fluides.'
  },
  en: {
    title: 'Tivela identity — monogram and motion',
    description: 'Tivela identity system: architectural monogram, editorial wordmark, and fluid motion.'
  },
  ar: {
    title: 'هوية تيڤيلا — المونوغرام والحركة',
    description: 'نظام هوية تيڤيلا: مونوغرام معماري وشعار تحريري وحركة سلسة.'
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
  return <BrandShowcase locale={safeLocale} serifClassName={cormorant.className} />;
}
