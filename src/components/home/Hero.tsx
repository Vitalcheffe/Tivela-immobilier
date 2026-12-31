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
    eyebrow: 'Maroc ↔ Émirats arabes unis · FR EN AR',
    before: 'Votre budget,',
    accent: 'lu des deux côtés.',
    subtitle: 'Cherchez une zone, puis voyez la surface que ce budget achète au Maroc et aux Émirats. Médianes indicatives, catalogue vide tant qu’aucun mandat n’est publié.',
    primary: 'Voir ce que j’achète',
    secondary: 'Calculer le coût réel',
    search: 'Ville, quartier ou zone',
    budget: 'Budget'
  },
  en: {
    eyebrow: 'Morocco ↔ United Arab Emirates · FR EN AR',
    before: 'Your budget,',
    accent: 'read on both shores.',
    subtitle: 'Search a zone, then see the area this budget buys in Morocco and the UAE. Indicative medians. The catalogue stays empty until a mandate is published.',
    primary: 'See what I can buy',
    secondary: 'Calculate the true cost',
    search: 'City, neighbourhood or zone',
    budget: 'Budget'
  },
  ar: {
    eyebrow: 'المغرب ↔ الإمارات العربية المتحدة · FR EN AR',
    before: 'ميزانيتك،',
    accent: 'مقروءة على الضفتين.',
    subtitle: 'ابحث عن منطقة، ثم اعرف المساحة التي تشتريها هذه الميزانية في المغرب والإمارات. وسطاء استرشادية. يبقى الكتالوج فارغاً حتى يُنشر تفويض.',
    primary: 'اعرف ماذا أشتري',
    secondary: 'احسب الكلفة الحقيقية',
    search: 'مدينة أو حي أو منطقة',
    budget: 'الميزانية'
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
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(17,17,17,0.28)_0%,rgba(17,17,17,0.42)_48%,rgba(17,17,17,0.62)_100%)]" />

      <div className="relative mx-auto flex min-h-[100svh] max-w-[1180px] flex-col items-center justify-center px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-28 text-center md:px-8 md:pb-20 md:pt-32">
        <div className="w-full max-w-3xl rounded-[32px] border border-white/20 bg-[rgba(17,17,17,0.38)] px-5 py-8 shadow-glass backdrop-blur-md md:px-10 md:py-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white">{t.eyebrow}</p>
        <h1 className={`mt-4 font-display text-[clamp(2.2rem,7vw,5.4rem)] font-semibold tracking-tight text-white ${locale === 'ar' ? 'leading-[1.35]' : 'leading-[1.02]'}`}>
          {t.before}{' '}
          <em className="font-editorial text-white">{t.accent}</em>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-white md:text-base">{t.subtitle}</p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a href="#budget" className="btn-primary !bg-white !text-ink hover:!bg-[#FAF9F6]">
            {t.primary}
          </a>
          <a href="#cout" className="rounded-full border border-white/60 px-5 py-3 text-sm font-semibold text-white">
            {t.secondary}
          </a>
        </div>

        <div className="mt-8 w-full max-w-2xl text-start">
          <HeroSearch locale={locale} zones={zones} placeholder={t.search} />
        </div>
        <a href="#budget" className="mt-4 inline-flex min-h-11 items-center rounded-full bg-white/90 px-4 text-sm font-semibold text-ink">
          {t.budget} → m²
        </a>

        <p className="mt-6 text-xs text-white/80">
          {zones.length > 0
            ? locale === 'en'
              ? `${zones.length} published zones · medians are indicative`
              : locale === 'ar'
                ? `${zones.length} منطقة منشورة · الوسطاء استرشادية`
                : `${zones.length} zones publiées · médianes indicatives`
            : locale === 'en'
              ? 'Published zones will appear here.'
              : locale === 'ar'
                ? 'ستظهر المناطق المنشورة هنا.'
                : 'Les zones publiées apparaîtront ici.'}
          {listingCount > 0 || programmeCount > 0
            ? locale === 'en'
              ? ` · ${programmeCount} programme${programmeCount === 1 ? '' : 's'} · ${listingCount} published home${listingCount === 1 ? '' : 's'}`
              : locale === 'ar'
                ? ` · ${programmeCount} مشروع · ${listingCount} عقار منشور`
                : ` · ${programmeCount} programme${programmeCount === 1 ? '' : 's'} · ${listingCount} bien${listingCount === 1 ? '' : 's'} publié${listingCount === 1 ? '' : 's'}`
            : ''}
        </p>
        <Link href="/marche" className="sr-only">
          {locale === 'en' ? 'Market guides' : locale === 'ar' ? 'أدلة السوق' : 'Guides marché'}
        </Link>
        </div>
      </div>
    </section>
  );
}
