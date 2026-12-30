import type { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { setRequestLocale } from 'next-intl/server';
import { agencyCopy } from '@/components/dashboards/agency/copy';
import { asDashLocale } from '@/components/dashboards/agency/locale';
import { routing, type Locale } from '@/i18n/routing';
import { buildMetadata } from '@/lib/seo';

const AgencyWorkspace = dynamic(() => import('@/components/dashboards/agency/AgencyWorkspace').then((mod) => mod.AgencyWorkspace));

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = asDashLocale(locale);
  const copy = agencyCopy(loc);
  return buildMetadata({
    title: copy.metaTitle,
    description: copy.metaDescription,
    path: '/workspace/agence',
    locale: loc as Locale,
    index: false
  });
}

export default async function AgencyWorkspacePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <AgencyWorkspace locale={asDashLocale(locale)} variant="full" />;
}
