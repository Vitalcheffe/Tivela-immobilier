import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { AdvisorPageClient } from '@/components/advisor/AdvisorPageClient';
import { buildMetadata } from '@/lib/seo';
import type { Locale } from '@/i18n/routing';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as Locale;
  const copy = {
    fr: { title: 'Conseiller Tivela', description: 'Conseiller Tivela : médianes publiées, coût réel et passage à un humain. Maroc et Émirats.' },
    en: { title: 'Tivela Advisor', description: 'Tivela Advisor: published medians, true cost, and a human handoff. Morocco and the UAE.' },
    ar: { title: 'مستشار تيڤيلا', description: 'مستشار تيڤيلا: وسطاء منشورة وكلفة حقيقية وانتقال إلى مستشار بشري.' }
  } as const;
  return buildMetadata({ ...copy[loc], path: loc === 'en' ? '/advisor' : '/conseiller', locale: loc });
}

export default async function ConseillerPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <AdvisorPageClient />;
}
