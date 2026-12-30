import type { Metadata } from 'next';
import { Suspense } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { ConfirmEmailPanel } from '@/components/auth/ConfirmEmailPanel';
import { authCopy } from '@/components/auth/copy';
import { buildMetadata } from '@/lib/seo';
import type { Locale } from '@/i18n/routing';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const safe = (locale === 'en' || locale === 'ar' ? locale : 'fr') as Locale;
  const copy = authCopy(safe);
  return {
    ...buildMetadata({ title: `${copy.confirmTitle} — Tivela`, description: copy.confirmLead, path: '/confirm-email', locale: safe }),
    robots: { index: false, follow: false }
  };
}

export default async function ConfirmEmailPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <Suspense fallback={null}>
      <ConfirmEmailPanel />
    </Suspense>
  );
}
