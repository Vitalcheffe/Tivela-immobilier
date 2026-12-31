'use client';

import { useLocale } from 'next-intl';

export function DevCatalogBanner({ visible }: { visible: boolean }) {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  if (!visible) return null;
  const text =
    locale === 'en'
      ? 'Local development catalogue — sample listings, never shown in production.'
      : locale === 'ar'
        ? 'كتالوج تطوير محلي — عقارات تجريبية لا تظهر في الإنتاج.'
        : 'Catalogue de développement local — fiches d’exemple, jamais affichées en production.';
  return (
    <div className="truncate border-b border-[#E7E3DC] bg-[#111111] px-4 py-2 text-center text-[10px] font-semibold uppercase tracking-[0.12em] text-white md:text-[11px]">
      {text}
    </div>
  );
}
