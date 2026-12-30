import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { MatchQuiz } from '@/components/match/MatchQuiz';
import { getMarketZones, toZoneMedian } from '@/lib/data';
import { buildMetadata } from '@/lib/seo';
import type { Locale } from '@/i18n/routing';

const META = {
  fr: { title: 'Tivela Match — trouver une zone au Maroc ou aux Émirats', description: 'Quiz en cinq étapes qui classe des zones de marché réelles selon budget, horizon, mode de vie et risque.' },
  en: { title: 'Tivela Match — find a zone in Morocco or the UAE', description: 'A five-step quiz that ranks real market zones by budget, horizon, lifestyle and risk.' },
  ar: { title: 'تيفيلا ماتش — اعثر على منطقة في المغرب أو الإمارات', description: 'اختبار من خمس خطوات يرتّب مناطق سوق حقيقية حسب الميزانية والأفق ونمط الحياة والمخاطر.' }
} as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as Locale;
  return buildMetadata({ title: META[loc].title, description: META[loc].description, path: '/match', locale: loc });
}

export default async function MatchPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const zones = (await getMarketZones()).map(toZoneMedian);
  return <MatchQuiz zones={zones} />;
}
