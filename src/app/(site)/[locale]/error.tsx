'use client';

import { useLocale } from 'next-intl';

const COPY = {
  fr: { title: 'Cette page n’a pas pu s’afficher.', retry: 'Réessayer' },
  en: { title: 'This page could not be displayed.', retry: 'Try again' },
  ar: { title: 'تعذّر عرض هذه الصفحة.', retry: 'إعادة المحاولة' }
} as const;

export default function Error({ reset }: { error: Error; reset: () => void }) {
  const locale = useLocale();
  const t = COPY[locale === 'en' || locale === 'ar' ? locale : 'fr'];
  return (
    <div className="mx-auto max-w-lg px-6 py-24 text-center">
      <h1 className="font-display text-3xl font-semibold tracking-tight">{t.title}</h1>
      <button type="button" className="btn-primary mt-8" onClick={reset}>{t.retry}</button>
    </div>
  );
}
