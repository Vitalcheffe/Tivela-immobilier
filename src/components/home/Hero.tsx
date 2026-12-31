import { Link } from '@/i18n/navigation';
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
    eyebrow: 'Maroc ↔ Émirats Arabes Unis',
    before: 'Lire le marché,',
    accent: 'puis choisir l’adresse.',
    subtitle:
      'Programmes off-plan, biens publiés et médianes de zone. Le catalogue s’ouvre au rythme des mandats réels — aucun volume inventé.',
    programmes: 'Voir les programmes',
    market: 'Intelligence marché',
    search: 'Ville, quartier ou programme'
  },
  en: {
    eyebrow: 'Morocco ↔ United Arab Emirates',
    before: 'Read the market,',
    accent: 'then choose the address.',
    subtitle:
      'Off-plan programmes, published homes and zone medians. The catalogue opens as real mandates arrive — no invented volume.',
    programmes: 'View programmes',
    market: 'Market intelligence',
    search: 'City, neighbourhood or programme'
  },
  ar: {
    eyebrow: 'المغرب ↔ الإمارات العربية المتحدة',
    before: 'اقرأ السوق،',
    accent: 'ثم اختر العنوان.',
    subtitle:
      'مشاريع على الخارطة وعقارات منشورة ووسطاء المناطق. يُفتح الكتالوج مع التفويضات الحقيقية — بلا أحجام مختلقة.',
    programmes: 'عرض المشاريع',
    market: 'ذكاء السوق',
    search: 'مدينة أو حي أو مشروع'
  }
};

export function Hero({
  locale,
  zones = [],
  listingCount = 0,
  programmeCount = 0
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
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(17,17,17,0.28)_0%,rgba(17,17,17,0.18)_40%,rgba(17,17,17,0.55)_100%)]" />

      <div className="relative mx-auto flex min-h-[100svh] max-w-[1180px] flex-col justify-end px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-28 md:px-8 md:pb-20 md:pt-32">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/80">{t.eyebrow}</p>
        <h1 className={`mt-4 max-w-4xl font-display text-[clamp(2rem,8vw,5.2rem)] font-semibold tracking-tight text-white ${locale === 'ar' ? 'leading-[1.35]' : 'leading-[1.02]'}`}>
          {t.before}{' '}
          <em className="font-editorial text-white">{t.accent}</em>
        </h1>
        <p className="mt-5 max-w-xl text-sm leading-7 text-white/85 md:text-base">{t.subtitle}</p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link href="/programmes" className="btn-primary !bg-white !text-ink hover:!bg-[#FAF9F6]">
            {t.programmes}
          </Link>
          <Link href="/marche" className="rounded-full border border-white/50 px-5 py-3 text-sm font-semibold text-white">
            {t.market}
          </Link>
        </div>

        <HeroSearch locale={locale} zones={zones} placeholder={t.search} />

        <p className="mt-6 text-xs text-white/70">
          {listingCount > 0 || programmeCount > 0
            ? locale === 'en'
              ? `${programmeCount} programme${programmeCount === 1 ? '' : 's'} · ${listingCount} published home${listingCount === 1 ? '' : 's'}`
              : locale === 'ar'
                ? `${programmeCount} مشروع · ${listingCount} عقار منشور`
                : `${programmeCount} programme${programmeCount === 1 ? '' : 's'} · ${listingCount} bien${listingCount === 1 ? '' : 's'} publié${listingCount === 1 ? '' : 's'}`
            : locale === 'en'
              ? 'No public listing is published yet. Market guides remain available.'
              : locale === 'ar'
                ? 'لا يوجد إعلان منشور بعد. أدلة السوق متاحة.'
                : 'Aucun bien public n’est encore publié. Les guides marché restent disponibles.'}
        </p>
      </div>
    </section>
  );
}
