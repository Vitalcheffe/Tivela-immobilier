'use client';

import { useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';

const COPY = {
  fr: { title: 'Cette adresse n’existe pas — ou pas encore.', lead: 'Le chemin existe, pas cette page.', cta: 'Retour à l’accueil' },
  en: { title: 'This address does not exist — or not yet.', lead: 'The path exists. This page does not.', cta: 'Back to home' },
  ar: { title: 'هذا العنوان غير موجود — أو ليس بعد.', lead: 'المسار موجود، وهذه الصفحة ليست كذلك.', cta: 'العودة إلى الرئيسية' }
} as const;

export function LocaleNotFound() {
  const locale = useLocale();
  const t = COPY[locale === 'en' || locale === 'ar' ? locale : 'fr'];
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-6">
      <div className="max-w-md text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">Tivela</p>
        <p className="mt-4 font-display text-6xl tracking-tight">404</p>
        <h1 className="mt-4 font-display text-2xl font-semibold tracking-tight md:text-3xl">{t.title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-[#5C5852]">{t.lead}</p>
        <Link href="/" className="btn-primary mt-8">{t.cta}</Link>
      </div>
    </div>
  );
}
