import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { AdvisorPageClient } from '@/components/advisor/AdvisorPageClient';
import { buildMetadata } from '@/lib/seo';
import type { Locale } from '@/i18n/routing';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as Locale;
  return buildMetadata({
    title: loc === 'en' ? 'Tivela Advisor' : loc === 'ar' ? 'مستشار تيڤيلا' : 'Conseiller Tivela',
    description:
      loc === 'en'
        ? 'Tivela Advisor: published medians, true cost, and a human handoff. Morocco and the UAE.'
        : loc === 'ar'
          ? 'مستشار تيڤيلا: وسطاء منشورة وكلفة حقيقية.'
          : 'Conseiller Tivela : médianes publiées, coût réel et passage à un humain.',
    path: loc === 'en' ? '/advisor' : '/conseiller',
    locale: loc
  });
}

export default async function AdvisorAliasPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  if (locale !== 'en') redirect(`/${locale}/conseiller`);
  return <AdvisorPageClient />;
}
