import type { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { setRequestLocale } from 'next-intl/server';
import { ownerCopy } from '@/components/dashboards/owner/copy';
import { asDashLocale } from '@/components/dashboards/owner/locale';
import { routing, type Locale } from '@/i18n/routing';
import { buildMetadata } from '@/lib/seo';

const OwnerWorkspace = dynamic(() => import('@/components/dashboards/owner/OwnerWorkspace').then((mod) => mod.OwnerWorkspace));

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = asDashLocale(locale);
  const copy = ownerCopy(loc);
  return {
    ...buildMetadata({
      title: copy.metaTitle,
      description: copy.metaDescription,
      path: '/workspace/proprietaire',
      locale: loc as Locale
    }),
    robots: { index: false, follow: false }
  };
}

export default async function OwnerWorkspacePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = asDashLocale(locale);
  setRequestLocale(locale);
  return <OwnerWorkspace locale={loc} />;
}
