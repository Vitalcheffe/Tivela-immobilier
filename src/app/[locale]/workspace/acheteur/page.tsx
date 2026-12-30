import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { BuyerWorkspace } from '@/components/dashboards/buyer/BuyerWorkspace';
import { buyerCopy } from '@/components/dashboards/buyer/copy';
import { asBuyerLocale } from '@/components/dashboards/buyer/model';
import { buildMetadata } from '@/lib/seo';
import { routing, type Locale } from '@/i18n/routing';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = asBuyerLocale(locale);
  const copy = buyerCopy(loc);
  return buildMetadata({
    title: copy.metaWorkspaceTitle,
    description: copy.metaWorkspaceDescription,
    path: '/workspace/acheteur',
    locale: loc as Locale
  });
}

export default async function BuyerWorkspacePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <BuyerWorkspace locale={locale} />;
}
