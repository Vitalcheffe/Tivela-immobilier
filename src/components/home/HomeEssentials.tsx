import { Building2, Calculator, Compass, Map as MapIcon, Sparkles } from 'lucide-react';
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
    { key: 'ma', name: t.morocco, list: zones.filter((zone) => zone.country === 'MA'), href: '/marche/casablanca' },
    { key: 'ae', name: t.emirates, list: zones.filter((zone) => zone.country === 'AE'), href: '/marche/dubai' }
  ];
  return (
    <section className="mx-auto max-w-[1180px] px-4 py-14 md:px-8 md:py-24">
      <h2 className="font-display text-[1.9rem] font-semibold leading-tight tracking-tight md:text-4xl">{t.markets}</h2>
      <p className="mt-3 max-w-xl text-sm leading-6 text-[#5C5852] md:text-base">{t.marketsLead}</p>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {markets.map((market) => {
          const range = rangeOf(market.list);
          return (
            <Link key={market.key} href={market.href} className="group rounded-[28px] border border-[#E7E3DC] bg-white p-6 transition-colors hover:border-[#111111] md:p-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">{market.name}</p>
              {range ? (
                <>
                  <p className="mt-3 font-display text-3xl font-semibold tracking-tight tabular-nums md:text-4xl" dir="ltr">
                    {formatNumber(range.min, locale)}
                    <span className="mx-2 text-[#8A857D]">–</span>
                    {formatNumber(range.max, locale)}
                    <span className="ms-2 text-base font-medium text-[#5C5852]">{range.currency}/m²</span>
                  </p>
                  <p className="mt-2 text-sm text-[#5C5852]">
                    {market.list.length} {t.zones}
                  </p>
                </>
              ) : (
                <p className="mt-3 text-sm text-[#5C5852]">{t.noData}</p>
              )}
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <span className="text-sm font-semibold underline-offset-4 group-hover:underline">{t.market}</span>
                {range ? (
                  <span className="rounded-full border border-[#E7E3DC] bg-[#FAF9F6] px-3 py-1 text-[11px] font-semibold text-[#5C5852]">
                    {locale === 'ar' ? 'تقدير تيڤيلا' : locale === 'en' ? 'Tivela estimate' : 'Estimation Tivela'}
                  </span>
                ) : null}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export function HomeExplore({ locale }: { locale: 'fr' | 'en' | 'ar' }) {
  const t = COPY[locale];
  const items = [
    { href: '/programmes', icon: Sparkles, title: t.programmes, text: t.programmesText },
    { href: '/carte', icon: MapIcon, title: t.carte, text: t.carteText },
    { href: '/simulateur', icon: Calculator, title: t.simulateur, text: t.simulateurText },
    { href: '/estimation', icon: Compass, title: t.estimation, text: t.estimationText }
  ];
  return (
    <section className="border-y border-[#E7E3DC] bg-[#FAF9F6]">
      <div className="mx-auto max-w-[1180px] px-4 py-14 md:px-8 md:py-24">
        <h2 className="font-display text-[1.9rem] font-semibold leading-tight tracking-tight md:text-4xl">{t.explore}</h2>
        <p className="mt-3 max-w-xl text-sm leading-6 text-[#5C5852] md:text-base">{t.exploreLead}</p>
        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {items.map((item) => (
            <Link key={item.href} href={item.href} className="group flex min-h-[132px] flex-col justify-between rounded-[24px] border border-[#E7E3DC] bg-white p-4 transition-colors hover:border-[#111111] md:min-h-[180px] md:p-5">
              <item.icon size={22} strokeWidth={1.6} aria-hidden className="text-[#111111]" />
              <span>
                <span className="block text-[15px] font-semibold leading-snug md:text-base">{item.title}</span>
                <span className="mt-1 block text-xs leading-5 text-[#5C5852] md:text-sm">{item.text}</span>
              </span>
            </Link>
          ))}
        </div>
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

export function HomeProfessionals({ locale }: { locale: 'fr' | 'en' | 'ar' }) {
  const t = COPY[locale];
  return (
    <section className="border-t border-[#E7E3DC] bg-white">
      <div className="mx-auto max-w-[1180px] px-4 py-12 md:px-8 md:py-16">
        <h2 className="font-display text-[1.6rem] font-semibold tracking-tight md:text-3xl">{t.pros}</h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-[#5C5852]">{t.prosLead}</p>
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          <Link href="/pour-agences" className="flex min-h-11 items-center justify-between gap-3 rounded-2xl border border-[#E7E3DC] bg-[#FAF9F6] px-5 py-4 text-sm font-semibold transition-colors hover:border-[#111111]">
            <span className="flex items-center gap-3">
              <Building2 size={18} strokeWidth={1.6} aria-hidden /> {t.agencies}
            </span>
            <span aria-hidden>→</span>
          </Link>
          <Link href="/pour-promoteurs" className="flex min-h-11 items-center justify-between gap-3 rounded-2xl border border-[#E7E3DC] bg-[#FAF9F6] px-5 py-4 text-sm font-semibold transition-colors hover:border-[#111111]">
            <span className="flex items-center gap-3">
              <Building2 size={18} strokeWidth={1.6} aria-hidden /> {t.developers}
            </span>
            <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
