import { AgencyDocumentShell } from '@/components/agencies/AgencyDocumentShell';
import { routing } from '@/i18n/routing';
import '@/styles/globals.css';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function OffMarketLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return <AgencyDocumentShell locale={locale}>{children}</AgencyDocumentShell>;
}
