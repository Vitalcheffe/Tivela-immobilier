import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { LocaleDocumentShell } from '@/components/layout/LocaleDocumentShell';
import { buildMetadata } from '@/lib/seo';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'nav' });
  return buildMetadata({
    title: `Tivela Immobilier — ${t('home')}`,
    description:
      'Marketplace immobilière Maroc ↔ Dubaï : achat, off-plan, investissement et studio IA. Casablanca, Marrakech, Rabat, Tanger, Agadir et les quartiers publiés de Dubaï.',
    path: '',
    locale: locale as (typeof routing.locales)[number]
  });
}

export default async function SiteLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return <LocaleDocumentShell locale={locale}>{children}</LocaleDocumentShell>;
}
