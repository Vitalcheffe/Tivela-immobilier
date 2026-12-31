import type { Neighborhood } from '@/lib/types';
import { HeroSearch } from '@/components/home/HeroSearch';

export type HeroZone = {
  slug: string;
  city: string;
  name: string;
  currency: string;
  medianPricePerSqm: number;
  grossYieldPct: number;
};

const COPY = {
  fr: {
    before: 'Votre budget,',
    accent: 'lu des deux côtés.',
    primary: 'Voir ce que j’achète',
    secondary: 'Calculer le coût réel',
    search: 'Ville, quartier ou zone'
  },
  en: {
    before: 'Your budget,',
    accent: 'read on both shores.',
    primary: 'See what I can buy',
    secondary: 'Calculate the true cost',
    search: 'City, neighbourhood or zone'
  },
  ar: {
    before: 'ميزانيتك،',
    accent: 'مقروءة على الضفتين.',
    primary: 'اعرف ماذا أشتري',
    secondary: 'احسب الكلفة الحقيقية',
    search: 'مدينة أو حي أو منطقة'
  }
};

export function Hero({
  locale,
  zones = []
}: {
  locale: 'fr' | 'en' | 'ar';
  neighborhoods?: Neighborhood[];
  zones?: HeroZone[];
  listingCount?: number;
  programmeCount?: number;
}) {
  const t = COPY[locale];

  return (
    <section className="relative min-h-[100svh] overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(17,17,17,0.22)_0%,rgba(17,17,17,0.38)_48%,rgba(17,17,17,0.58)_100%)]" />

      <div className="relative mx-auto flex min-h-[100svh] max-w-[1180px] flex-col items-center justify-center px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-28 text-center md:px-8 md:pb-20 md:pt-32">
        <div className="w-full max-w-3xl rounded-[32px] border border-white/20 bg-[rgba(17,17,17,0.42)] px-5 py-8 shadow-glass backdrop-blur-md md:px-10 md:py-12">
          <h1 className={`font-display text-[clamp(2.4rem,7.4vw,5.6rem)] font-semibold tracking-tight text-white ${locale === 'ar' ? 'leading-[1.35]' : 'leading-[1.02]'}`}>
            {t.before}{' '}
            <em className="font-editorial text-white">{t.accent}</em>
          </h1>

          <div className="mt-8 w-full text-start">
            <HeroSearch locale={locale} zones={zones} placeholder={t.search} />
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <a href="#budget" className="btn-primary !bg-white !text-ink hover:!bg-[#FAF9F6]">
              {t.primary}
            </a>
            <a href="#cout" className="inline-flex min-h-11 items-center rounded-full border border-white/60 px-5 py-3 text-sm font-semibold text-white">
              {t.secondary}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
