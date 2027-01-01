import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { PreviewLoader } from '@/features/catalogue/PreviewLoader';
import { asDevLocale } from '@/lib/dev-locale';
import { routing } from '@/i18n/routing';

export const dynamic = 'force-dynamic';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  return { robots: { index: false, follow: false }, title: 'Aperçu programme — Tivela' };
}

export default async function DeveloperPreviewPage({
  params
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return <PreviewLoader locale={asDevLocale(locale)} projectId={id} />;
}
