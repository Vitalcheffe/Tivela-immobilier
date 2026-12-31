'use client';

import { useEffect, useState } from 'react';

const COPY = {
  fr: { title: 'Cette adresse n’existe pas — ou pas encore.', lead: 'Le chemin existe, pas cette page.', cta: 'Retour à l’accueil', search: 'Rechercher un bien ou créer une alerte' },
  en: { title: 'This address does not exist — or not yet.', lead: 'The path exists. This page does not.', cta: 'Back to home', search: 'Search a home or create an alert' },
  ar: { title: 'هذا العنوان غير موجود — أو ليس بعد.', lead: 'المسار موجود، وهذه الصفحة ليست كذلك.', cta: 'العودة إلى الرئيسية', search: 'ابحث عن عقار أو أنشئ تنبيهًا' }
} as const;

function localeFromPath(pathname: string): 'fr' | 'en' | 'ar' {
  if (pathname === '/en' || pathname.startsWith('/en/')) return 'en';
  if (pathname === '/ar' || pathname.startsWith('/ar/')) return 'ar';
  return 'fr';
}

export function RootNotFound() {
  const [locale, setLocale] = useState<'fr' | 'en' | 'ar'>('fr');

  useEffect(() => {
    const next = localeFromPath(window.location.pathname);
    setLocale(next);
    document.documentElement.lang = next;
    document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr';
  }, []);

  const t = COPY[locale];
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-6">
      <div className="max-w-md text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">Tivela</p>
        <p className="mt-4 font-display text-6xl tracking-tight">404</p>
        <h1 className="mt-4 font-display text-2xl font-semibold tracking-tight md:text-3xl">{t.title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-[#5C5852]">{t.lead}</p>
        <div className="mt-8 flex flex-col items-center gap-3">
          <a href={`/${locale}`} className="btn-primary">{t.cta}</a>
          <a href={`/${locale}/collection`} className="btn-secondary">{t.search}</a>
        </div>
      </div>
    </div>
  );
}
