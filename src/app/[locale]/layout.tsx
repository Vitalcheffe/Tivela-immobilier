import { LocaleDocumentShell } from '@/components/layout/LocaleDocumentShell';
import { routing } from '@/i18n/routing';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return <LocaleDocumentShell locale={locale}>{children}</LocaleDocumentShell>;
}
