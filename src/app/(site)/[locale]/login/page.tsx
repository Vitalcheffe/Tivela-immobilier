import type { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { Suspense } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { buildMetadata } from '@/lib/seo';
import type { Locale } from '@/i18n/routing';

const LoginForm = dynamic(() => import('@/components/auth/LoginForm').then((mod) => mod.LoginForm));

const META = {
  fr: { title: 'Connexion — Tivela Immobilier', description: 'Accédez à votre espace privé Tivela.' },
  en: { title: 'Sign in — Tivela Immobilier', description: 'Enter your private Tivela workspace.' },
  ar: { title: 'تسجيل الدخول — Tivela Immobilier', description: 'ادخل إلى مساحتك الخاصة في Tivela.' }
} as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const safe = (locale === 'en' || locale === 'ar' ? locale : 'fr') as Locale;
  return buildMetadata({
    title: META[safe].title,
    description: META[safe].description,
    path: '/login',
    locale: safe,
    index: false
  });
}

export default async function LoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
