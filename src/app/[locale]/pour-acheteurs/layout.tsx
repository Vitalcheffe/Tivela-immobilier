import { BuyerDocumentShell } from '@/components/dashboards/buyer/BuyerDocumentShell';
import { routing } from '@/i18n/routing';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function PourAcheteursLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return <BuyerDocumentShell locale={locale}>{children}</BuyerDocumentShell>;
}
