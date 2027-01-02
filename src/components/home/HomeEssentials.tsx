import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import type { ZoneMedian } from '@/lib/data';
import { formatNumber } from '@/lib/currency';

/* ------------------------------------------------------------------ */
/* L'essentiel de l'accueil, sans mouvement : deux marchés, quatre     */
/* accès, le neuf, le conseiller, les villes, les professionnels.       */
/* ------------------------------------------------------------------ */

const COPY = {
  fr: {
    markets: 'Deux marchés, une même lecture.',
    marketsLead: 'Des médianes de quartier publiées avec leur source, jamais un prix inventé.',
    morocco: 'Maroc',
    emirates: 'Émirats arabes unis',
    zones: 'quartiers publiés',
    from: 'de',
    to: 'à',
    market: 'Voir le marché',
    noData: 'Premières médianes en cours de publication.',
    explore: 'Tout part d’ici.',
    exploreLead: 'Quatre outils, une seule source de chiffres.',
    programmes: 'Programmes neufs',
    programmesText: 'Plans, lots, paiement, chantier.',
    carte: 'Carte des prix',
    carteText: 'Les médianes quartier par quartier.',
    simulateur: 'Simulateur et frais',
    simulateurText: 'Crédit, capacité, coût réel.',
    estimation: 'Estimation',
    estimationText: 'Ce que vaut votre bien, honnêtement.',
    advisor: 'Un conseiller qui ne répond qu’avec nos données.',
    advisorLead: 'Posez votre question en français, anglais, arabe ou darija : il cite ses sources et vous oriente.',
    advisorCta: 'Ouvrir le conseiller',
    cities: 'Villes',
    pros: 'Professionnels',
    prosLead: 'Publiez vos annonces et vos programmes, suivez vos leads, vendez.',
    agencies: 'Agences et agents',
    developers: 'Promoteurs'
  },
  en: {
    markets: 'Two markets, one reading.',
    marketsLead: 'Published neighbourhood medians with their source — never an invented price.',
    morocco: 'Morocco',
    emirates: 'United Arab Emirates',
    zones: 'published neighbourhoods',
    from: 'from',
    to: 'to',
    market: 'See the market',
    noData: 'First medians being published.',
    explore: 'Everything starts here.',
    exploreLead: 'Four tools, one source of figures.',
    programmes: 'New-build programmes',
    programmesText: 'Plans, lots, payment, construction.',
    carte: 'Price map',
    carteText: 'Medians for every neighbourhood.',
    simulateur: 'Simulator and fees',
    simulateurText: 'Mortgage, capacity, true cost.',
    estimation: 'Valuation',
    estimationText: 'What your property is worth, honestly.',
    advisor: 'An advisor that only answers from our data.',
    advisorLead: 'Ask in French, English, Arabic or Darija: it cites its sources and guides you.',
    advisorCta: 'Open the advisor',
    cities: 'Cities',
    pros: 'Professionals',
    prosLead: 'Publish your listings and programmes, follow your leads, sell.',
    agencies: 'Agencies and agents',
    developers: 'Developers'
  },
  ar: {
    markets: 'سوقان، قراءة واحدة.',
    marketsLead: 'وسيطات الأحياء المنشورة مع مصدرها، لا ثمن مختلق أبداً.',
    morocco: 'المغرب',
    emirates: 'الإمارات العربية المتحدة',
    zones: 'حي منشور',
    from: 'من',
    to: 'إلى',
    market: 'عرض السوق',
    noData: 'أول وسيطات قيد النشر.',
    explore: 'كل شيء يبدأ هنا.',
    exploreLead: 'أربع أدوات، مصدر واحد للأرقام.',
    programmes: 'المشاريع الجديدة',
    programmesText: 'المخططات، الوحدات، الدفع، البناء.',
    carte: 'خريطة الأسعار',
    carteText: 'وسيطات كل حي.',
    simulateur: 'المحاكي والرسوم',
    simulateurText: 'القرض، القدرة، الكلفة الحقيقية.',
    estimation: 'التقدير',
    estimationText: 'قيمة عقارك بصدق.',
    advisor: 'مستشار لا يجيب إلا من بياناتنا.',
    advisorLead: 'اسأل بالفرنسية أو الإنجليزية أو العربية أو الدارجة: يذكر مصادره ويوجّهك.',
    advisorCta: 'افتح المستشار',
    cities: 'المدن',
    pros: 'المهنيون',
    prosLead: 'انشر إعلاناتك ومشاريعك، تابع عملاءك، بع.',
    agencies: 'الوكالات والوكلاء',
    developers: 'المطوّرون'
  }
} as const;

const CITIES = [
  { slug: 'casablanca', fr: 'Casablanca', en: 'Casablanca', ar: 'الدار البيضاء' },
  { slug: 'rabat', fr: 'Rabat', en: 'Rabat', ar: 'الرباط' },
  { slug: 'marrakech', fr: 'Marrakech', en: 'Marrakech', ar: 'مراكش' },
  { slug: 'tanger', fr: 'Tanger', en: 'Tangier', ar: 'طنجة' },
  { slug: 'agadir', fr: 'Agadir', en: 'Agadir', ar: 'أكادير' },
  { slug: 'dubai', fr: 'Dubaï', en: 'Dubai', ar: 'دبي' }
] as const;

function rangeOf(zones: ZoneMedian[]): { min: number; max: number; currency: ZoneMedian['currency'] } | null {
  if (zones.length === 0) return null;
  const values = zones.map((zone) => zone.medianPricePerSqm).filter((value) => value > 0);
  if (values.length === 0) return null;
  return { min: Math.min(...values), max: Math.max(...values), currency: zones[0].currency };
}

export function HomeMarkets({ locale, zones }: { locale: 'fr' | 'en' | 'ar'; zones: ZoneMedian[] }) {
  const t = COPY[locale];
  const markets = [
    { key: 'ma', name: t.morocco, list: zones.filter((zone) => zone.country === 'MA'), href: '/marche/casablanca', image: '/media/editorial/morocco-riad.webp' },
    { key: 'ae', name: t.emirates, list: zones.filter((zone) => zone.country === 'AE'), href: '/marche/dubai', image: '/media/editorial/dubai-skyline.jpg' }
  ];
  return (
    <section className="mx-auto max-w-[1180px] px-4 py-14 md:px-8 md:py-24">
      <h2 className="font-display text-[1.9rem] font-semibold leading-tight tracking-tight md:text-4xl">{t.markets}</h2>
      <p className="mt-3 max-w-xl text-sm leading-6 text-[#5C5852] md:text-base">{t.marketsLead}</p>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {markets.map((market) => {
          const range = rangeOf(market.list);
          return (
            <Link key={market.key} href={market.href} className="group relative block min-h-[300px] overflow-hidden rounded-[28px] bg-[#0B141B] text-white md:min-h-[340px]">
              <Image src={market.image} alt="" fill sizes="(max-width: 767px) 100vw, 50vw" className="object-cover opacity-80 transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#0B141B]/95 from-0% via-[#0B141B]/60 via-45% to-[#0B141B]/15 to-100%" />
              <div className="relative flex min-h-[300px] flex-col justify-end p-6 md:min-h-[340px] md:p-8">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/80">{market.name}</p>
                {range ? (
                  <>
                    <p className="mt-3 font-display text-3xl font-semibold tracking-tight tabular-nums md:text-4xl" dir="ltr">
                      {formatNumber(range.min, locale)}
                      <span className="mx-2 text-white/60">–</span>
                      {formatNumber(range.max, locale)}
                      <span className="ms-2 text-base font-medium text-white/80">{range.currency}/m²</span>
                    </p>
                    <p className="mt-2 text-sm text-white/80">
                      {market.list.length} {t.zones}
                    </p>
                  </>
                ) : (
                  <p className="mt-3 text-sm text-white/80">{t.noData}</p>
                )}
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <span className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white/15 px-4 text-sm font-semibold backdrop-blur-sm">
                    {t.market}
                    <ArrowRight size={14} aria-hidden className="rtl:rotate-180" />
                  </span>
                  {range ? (
                    <span className="rounded-full border border-white/30 px-3 py-1 text-[11px] font-semibold text-white/85">
                      {locale === 'ar' ? 'تقدير تيڤيلا' : locale === 'en' ? 'Tivela estimate' : 'Estimation Tivela'}
                    </span>
                  ) : null}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export function HomeAdvisor({ locale }: { locale: 'fr' | 'en' | 'ar' }) {
  const t = COPY[locale];
  return (
    <section className="mx-auto max-w-[1180px] px-4 py-14 md:px-8 md:py-24">
      <div className="rounded-[28px] bg-[#111111] p-6 text-white md:p-10">
        <h2 className="max-w-2xl font-display text-[1.8rem] font-semibold leading-tight tracking-tight md:text-4xl">{t.advisor}</h2>
        <p className="mt-3 max-w-xl text-sm leading-6 text-white/80 md:text-base">{t.advisorLead}</p>
        <Link href="/conseiller" className="btn mt-6 inline-flex min-h-12 items-center rounded-full bg-white px-5 text-sm font-semibold text-[#111111]">
          {t.advisorCta}
        </Link>
      </div>
    </section>
  );
}

export function HomeCities({ locale }: { locale: 'fr' | 'en' | 'ar' }) {
  const t = COPY[locale];
  return (
    <section className="mx-auto max-w-[1180px] px-4 pb-10 md:px-8">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">{t.cities}</p>
      <ul className="mt-3 flex flex-wrap gap-x-2 gap-y-1">
        {CITIES.map((city, index) => (
          <li key={city.slug}>
            <Link href={`/marche/${city.slug}`} className="inline-flex min-h-11 items-center text-sm font-medium text-[#111111] underline-offset-4 hover:underline">
              {city[locale]}
              {index < CITIES.length - 1 ? <span aria-hidden className="ms-2 text-[#8A857D]">·</span> : null}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
