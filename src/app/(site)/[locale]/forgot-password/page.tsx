import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { ForgotPasswordForm } from '@/components/auth/ForgotPasswordForm';
import { authCopy } from '@/components/auth/copy';
import { buildMetadata } from '@/lib/seo';
import type { Locale } from '@/i18n/routing';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const safe = (locale === 'en' || locale === 'ar' ? locale : 'fr') as Locale;
  const copy = authCopy(safe);
  return {
    ...buildMetadata({ title: `${copy.forgotTitle} — Tivela`, description: copy.forgotLead, path: '/forgot-password', locale: safe }),
    robots: { index: false, follow: false }
  };
}

export default async function ForgotPasswordPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <ForgotPasswordForm />;
}
