import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { ResetPasswordForm } from '@/components/auth/ResetPasswordForm';
import { authCopy } from '@/components/auth/copy';
import { buildMetadata } from '@/lib/seo';
import type { Locale } from '@/i18n/routing';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const safe = (locale === 'en' || locale === 'ar' ? locale : 'fr') as Locale;
  const copy = authCopy(safe);
  return {
    ...buildMetadata({ title: `${copy.resetTitle} — Tivela`, description: copy.resetLead, path: '/reset-password', locale: safe }),
    robots: { index: false, follow: false }
  };
}

export default async function ResetPasswordPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <ResetPasswordForm />;
}
