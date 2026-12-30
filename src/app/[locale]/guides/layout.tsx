import { GuidesDocumentShell } from '@/components/guides/GuidesDocumentShell';
import { routing } from '@/i18n/routing';
import '@/styles/globals.css';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function GuidesLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return <GuidesDocumentShell locale={locale}>{children}</GuidesDocumentShell>;
}
