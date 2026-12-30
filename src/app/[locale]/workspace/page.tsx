import { Suspense } from 'react';
import type { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { setRequestLocale } from 'next-intl/server';
import { buyerCopy } from '@/components/dashboards/buyer/copy';
import { asBuyerLocale } from '@/components/dashboards/buyer/model';
import { buildMetadata } from '@/lib/seo';
import { routing, type Locale } from '@/i18n/routing';

const WorkspaceGateway = dynamic(() =>
  import('@/components/dashboards/buyer/WorkspaceGateway').then((mod) => mod.WorkspaceGateway)
);

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = asBuyerLocale(locale);
  const copy = buyerCopy(loc);
  return buildMetadata({
    title: copy.metaGatewayTitle,
    description: copy.metaGatewayDescription,
    path: '/workspace',
    index: false,
    locale: loc as Locale
  });
}

export default async function WorkspacePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAF9F6] p-8 text-sm text-[#736E66]">…</div>}>
      <WorkspaceGateway locale={locale} />
    </Suspense>
  );
}
