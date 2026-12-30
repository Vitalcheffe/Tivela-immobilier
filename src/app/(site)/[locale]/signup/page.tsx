import type { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { setRequestLocale } from 'next-intl/server';
import { buildMetadata } from '@/lib/seo';
import type { Locale } from '@/i18n/routing';

const SignupFlow = dynamic(() => import('@/components/auth/SignupFlow').then((mod) => mod.SignupFlow));

const META = {
  fr: { title: 'Créer un accès — Tivela Immobilier', description: 'Ouvrez votre espace privé Tivela selon votre rôle.' },
  en: { title: 'Create access — Tivela Immobilier', description: 'Open your private Tivela workspace for your role.' },
  ar: { title: 'إنشاء حساب — Tivela Immobilier', description: 'افتح مساحتك الخاصة في Tivela حسب دورك.' }
} as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const safe = (locale === 'en' || locale === 'ar' ? locale : 'fr') as Locale;
  return buildMetadata({
    title: META[safe].title,
    description: META[safe].description,
    path: '/signup',
    locale: safe,
    index: false
  });
}

export default async function SignupPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <SignupFlow />;
}
