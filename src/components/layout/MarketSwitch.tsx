'use client';

import { useLocale } from 'next-intl';
import { useMarket, type MarketHub } from '@/components/providers/MarketProvider';

const LABEL: Record<'fr' | 'en' | 'ar', Record<MarketHub, string>> = {
  fr: { MA: 'Maroc', AE: 'Émirats', compare: 'Comparer' },
  en: { MA: 'Morocco', AE: 'UAE', compare: 'Compare' },
  ar: { MA: 'المغرب', AE: 'الإمارات', compare: 'مقارنة' }
};

export function MarketSwitch() {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const { market, setMarket } = useMarket();

  return (
    <div
      className="inline-flex items-center rounded-full bg-white/70 p-1 shadow-card"
      role="tablist"
      aria-label={locale === 'ar' ? 'السوق' : locale === 'en' ? 'Market' : 'Marché'}
    >
      {(['MA', 'AE', 'compare'] as const).map((hub) => {
        const on = market === hub;
        return (
          <button
            key={hub}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => setMarket(hub)}
            className={`rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition md:px-3 ${
              on ? 'bg-ink text-white shadow-sm' : 'text-ink/70 hover:text-ink'
            }`}
          >
            {LABEL[locale][hub]}
          </button>
        );
      })}
    </div>
  );
}
