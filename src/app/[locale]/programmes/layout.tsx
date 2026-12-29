import { DevelopmentsDocumentShell } from '@/components/developments/DevelopmentsDocumentShell';
import { routing } from '@/i18n/routing';
import '@/styles/globals.css';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function ProgrammesLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return <DevelopmentsDocumentShell locale={locale}>{children}</DevelopmentsDocumentShell>;
}
