import type { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { setRequestLocale } from 'next-intl/server';
import { developerCopy } from '@/components/dashboards/developer/copy';
import { asDashLocale } from '@/components/dashboards/developer/locale';
import { routing, type Locale } from '@/i18n/routing';
import { buildMetadata } from '@/lib/seo';

const DeveloperWorkspace = dynamic(() =>
  import('@/components/dashboards/developer/DeveloperWorkspace').then((mod) => mod.DeveloperWorkspace)
);

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = asDashLocale(locale);
  const copy = developerCopy(loc);
  return {
    ...buildMetadata({
      title: copy.metaTitle,
      description: copy.metaDescription,
      path: '/workspace/promoteur',
      locale: loc as Locale
    }),
    robots: { index: false, follow: false }
  };
}

export default async function DeveloperWorkspacePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = asDashLocale(locale);
  setRequestLocale(locale);
  return <DeveloperWorkspace locale={loc} />;
}
