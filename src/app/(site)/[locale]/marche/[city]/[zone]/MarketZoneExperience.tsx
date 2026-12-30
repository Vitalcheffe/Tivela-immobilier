'use client';

import { Link } from '@/i18n/navigation';
import { PropertyCard } from '@/components/collection/PropertyCard';
import { SmartEstimateWidget } from '@/components/estimate/SmartEstimateWidget';
import { AnimatedCounter, FadeRise, StaggerGrid, StaggerItem } from '@/components/motion';
import { MagneticLink } from '@/components/agencies/MagneticLink';
import type { Property } from '@/lib/types';
import type { ZoneMedian } from '@/lib/data';
import type { Locale } from '@/i18n/routing';

type FaqItem = { question: string; answer: string };

type NearbyCard = {
  slug: string;
  href: string;
  cityName: string;
  name: string;
  median: number;
  currency: string;
};

type IpaiView = {
  bulletin: string;
  period: string;
  indexGlobal: number | null;
  qoqPct: number;
  yoyPct: number | null;
  apartmentQoqPct: number | null;
  villaQoqPct: number | null;
  landQoqPct: number | null;
} | null;

const COPY = {
  fr: {
    corridor: 'Maroc & Émirats Arabes Unis',
    market: 'Guide marché',
    price: 'Médiane',
    yield: 'Rendement brut',
    net: 'Rendement net',
    sample: 'Échantillon',
    confidenceHigh: 'confiance élevée',
    confidenceMedium: 'confiance moyenne',
    confidenceLow: 'confiance basse',
    distribution: 'Distribution',
    distributionAccent: 'P25–P75',
    median: 'Médiane',
    yoy: 'Variation annuelle',
    yieldTitle: 'Rendement',
    yieldAccent: 'brut et net',
    gross: 'Rendement brut',
    acquisition: 'Frais d’acquisition',
    holding: 'Charges de détention',
    context: 'Contexte',
    contextAccent: 'de marché',
    ipaiSource: 'Source officielle',
    ipaiIndex: 'indice global',
    qoq: 'trimestre',
    ipaiApartment: 'Appartements t/t',
    ipaiVilla: 'Villas t/t',
    ipaiLand: 'Terrains t/t',
    ipaiNote: 'L’IPAI mesure le mouvement des prix, pas le niveau en dirhams au m². Les médianes de quartier sont des agrégats Tivela anonymisés.',
    dldNote: 'Médianes de communauté anonymisées, converties en AED/m². Aux Émirats Arabes Unis, le Dubai Land Department reste le registre de transactions de référence pour Dubaï.',
    homes: 'Biens du',
    homesAccent: 'quartier',
    empty: 'Aucun bien publié dans ce quartier pour l’instant.',
    sell: 'Publier ou demander une valorisation',
    faq: 'Questions',
    faqAccent: 'fréquentes',
    nearby: 'Quartiers',
    nearbyAccent: 'voisins'
  },
  en: {
    corridor: 'Morocco & United Arab Emirates',
    market: 'Market guide',
    price: 'Median',
    yield: 'Gross yield',
    net: 'Net yield',
    sample: 'Sample',
    confidenceHigh: 'high confidence',
    confidenceMedium: 'medium confidence',
    confidenceLow: 'low confidence',
    distribution: 'P25–P75',
    distributionAccent: 'distribution',
    median: 'Median',
    yoy: 'Year-on-year change',
    yieldTitle: 'Gross and',
    yieldAccent: 'net yield',
    gross: 'Gross yield',
    acquisition: 'Acquisition costs',
    holding: 'Holding costs',
    context: 'Market',
    contextAccent: 'context',
    ipaiSource: 'Official source',
    ipaiIndex: 'global index',
    qoq: 'quarter',
    ipaiApartment: 'Apartments q/q',
    ipaiVilla: 'Villas q/q',
    ipaiLand: 'Land q/q',
    ipaiNote: 'IPAI measures price movement, not the dirham level per sqm. Neighbourhood medians are anonymised Tivela aggregates.',
    dldNote: 'Anonymised community medians, converted to AED/sqm. In the United Arab Emirates, the Dubai Land Department remains the reference transaction register for Dubai.',
    homes: 'Homes in this',
    homesAccent: 'neighborhood',
    empty: 'No published home in this neighborhood yet.',
    sell: 'List or request a valuation',
    faq: 'Frequently asked',
    faqAccent: 'questions',
    nearby: 'Nearby',
    nearbyAccent: 'neighbourhoods'
  },
  ar: {
    corridor: 'المغرب والإمارات العربية المتحدة',
    market: 'دليل السوق',
    price: 'الوسيط',
    yield: 'العائد الإجمالي',
    net: 'العائد الصافي',
    sample: 'العينة',
    confidenceHigh: 'ثقة مرتفعة',
    confidenceMedium: 'ثقة متوسطة',
    confidenceLow: 'ثقة منخفضة',
    distribution: 'توزيع',
    distributionAccent: 'الربيع',
    median: 'الوسيط',
    yoy: 'التغير السنوي',
    yieldTitle: 'العائد الإجمالي',
    yieldAccent: 'والصافي',
    gross: 'العائد الإجمالي',
    acquisition: 'رسوم الاقتناء',
    holding: 'تكاليف الاحتفاظ',
    context: 'سياق',
    contextAccent: 'السوق',
    ipaiSource: 'المصدر الرسمي',
    ipaiIndex: 'المؤشر العام',
    qoq: 'الفصل',
    ipaiApartment: 'الشقق فصلياً',
    ipaiVilla: 'الفلل فصلياً',
    ipaiLand: 'الأراضي فصلياً',
    ipaiNote: 'يقيس مؤشر IPAI حركة الأسعار وليس مستوى الدرهم للمتر. متوسطات الأحياء تجميعات Tivela مجهولة المصدر.',
    dldNote: 'متوسطات مجتمعية مجهولة، محوّلة إلى درهم/م². في الإمارات العربية المتحدة تبقى دائرة الأراضي في دبي سجل المعاملات المرجعي.',
    homes: 'عقارات',
    homesAccent: 'الحي',
    empty: 'لا عقار منشور في هذا الحي بعد.',
    sell: 'انشر أو اطلب تقييماً',
    faq: 'أسئلة',
    faqAccent: 'شائعة',
    nearby: 'أحياء',
    nearbyAccent: 'مجاورة'
  }
} as const;

export function MarketZoneExperience({
  locale,
  name,
  cityName,
  description,
  unit,
  median,
  p25,
  p75,
  medianPos,
  grossYield,
  netYield,
  yoyDelta,
  sampleCount,
  confidence,
  acquisition,
  holding,
  country,
  ipai,
  nationalIndex,
  properties,
  faqs,
  nearby,
  defaultCity,
  defaultZone,
  defaultType,
  defaultSurface,
  heroImage,
  estimateZones
}: {
  locale: Locale;
  name: string;
  cityName: string;
  description: string;
  unit: string;
  median: number;
  p25: number;
  p75: number;
  medianPos: number;
  grossYield: number;
  netYield: number;
  yoyDelta: number;
  sampleCount: number;
  confidence: string;
  acquisition: number;
  holding: number;
  country: 'MA' | 'AE';
  ipai: IpaiView;
  nationalIndex: number | null;
  properties: Property[];
  faqs: FaqItem[];
  nearby: NearbyCard[];
  defaultCity: string;
  defaultZone: string;
  defaultType: 'villa' | 'apartment' | 'terrain';
  defaultSurface: number;
  heroImage: string;
  estimateZones: ZoneMedian[];
}) {
  const t = COPY[locale];
  const numberLocale = locale === 'ar' ? 'ar-MA' : locale === 'en' ? 'en-GB' : 'fr-MA';
  const nameParts = name.split(' ');
  const accent = nameParts.slice(-1)[0];
  const before = nameParts.slice(0, -1).join(' ');

  return (
    <>
      <header className="px-4 pt-4 md:px-8">
        <FadeRise>
          <div className="mx-auto grid max-w-[1180px] overflow-hidden rounded-[32px] border border-white/70 bg-[linear-gradient(160deg,#f7f4ee_0%,#ffffff_46%,#eef2ff_100%)] shadow-card lg:grid-cols-[1.15fr_0.85fr]">
            <div className="px-6 py-10 md:px-12 md:py-12">
              <div className="flex flex-wrap gap-2">
                <span className="pill-lilac">{t.market}</span>
                <span className="glass rounded-full px-3 py-1 text-[11px] font-semibold">{t.corridor}</span>
              </div>
              <p className="mt-5 text-sm font-semibold text-muted">{cityName}</p>
              <h1 className={`mt-2 font-display text-[clamp(2.2rem,5vw,4.2rem)] font-semibold tracking-tight ${locale === 'ar' ? 'leading-[1.35]' : 'leading-[1.05]'}`}>
                {before ? `${before} ` : null}
                <em className="font-editorial text-cobalt">{accent}</em>
              </h1>
              <p className="mt-5 max-w-3xl text-[15px] leading-7 text-ink/80">{description}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <span className="glass inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-semibold tabular-nums">
                  {t.price}
                  <AnimatedCounter value={median} locale={numberLocale} />
                  <span className="font-medium text-muted">{unit}</span>
                </span>
                <span className="glass inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-semibold tabular-nums">
                  {t.yield}
                  <AnimatedCounter value={grossYield} decimals={1} locale={numberLocale} suffix="%" />
                </span>
                <span className="glass inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-semibold tabular-nums">
                  {t.net}
                  <AnimatedCounter value={netYield} decimals={1} locale={numberLocale} suffix="%" />
                </span>
                <span className="glass inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-semibold tabular-nums">
                  {t.sample} <AnimatedCounter value={sampleCount} locale={numberLocale} /> ·{' '}
                  {confidence === 'high' ? t.confidenceHigh : confidence === 'low' ? t.confidenceLow : t.confidenceMedium}
                </span>
              </div>
              <div className="mt-7 flex flex-wrap gap-3">
                <MagneticLink href="/vendre-express" className="bg-ink text-white shadow-[0_10px_30px_-12px_rgba(18,18,22,0.55)]">
                  {t.sell}
                </MagneticLink>
                <button type="button" onClick={() => window.print()} className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink shadow-card">
                  {locale === 'en' ? 'Print zone report' : locale === 'ar' ? 'اطبع تقرير المنطقة' : 'Imprimer le rapport de zone'}
                </button>
                <button type="button" onClick={() => void navigator.clipboard.writeText(window.location.href)} className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink shadow-card">
                  {locale === 'en' ? 'Copy link' : locale === 'ar' ? 'نسخ الرابط' : 'Copier le lien'}
                </button>
              </div>
            </div>
            <div className="relative min-h-[240px] self-stretch overflow-hidden lg:min-h-[420px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={heroImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
            </div>
          </div>
        </FadeRise>
      </header>

      <div className="mx-auto max-w-[1180px] px-4 py-10 md:px-8 md:py-12">
        <section className="grid gap-6 lg:grid-cols-2">
          <FadeRise>
            <div className="h-full rounded-[28px] border border-line bg-white p-6 shadow-card md:p-8">
              <h2 className="font-display text-3xl font-semibold tracking-tight">
                {t.distribution} <em className="font-editorial text-cobalt">{t.distributionAccent}</em>
              </h2>
              <p className="mt-3 text-sm text-muted">
                P25 {p25.toLocaleString(numberLocale)} · {t.median} {median.toLocaleString(numberLocale)} · P75 {p75.toLocaleString(numberLocale)} {unit}
              </p>
              <div className="relative mt-8 h-2 rounded-full bg-canvas">
                <div className="absolute inset-y-0 start-0 end-0 rounded-full bg-ink/10" />
                <div
                  className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white bg-ink shadow-card"
                  style={{ insetInlineStart: `${medianPos}%` }}
                />
              </div>
              <p className="mt-5 text-sm text-muted">
                {t.yoy}{' '}
                <span className="font-semibold text-ink tabular-nums">
                  {yoyDelta > 0 ? '+' : ''}
                  {yoyDelta.toLocaleString(numberLocale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%
                </span>
              </p>
            </div>
          </FadeRise>
          <FadeRise delay={0.08}>
            <div className="h-full rounded-[28px] border border-line bg-white p-6 shadow-card md:p-8">
              <h2 className="font-display text-3xl font-semibold tracking-tight">
                {t.yieldTitle} <em className="font-editorial text-cobalt">{t.yieldAccent}</em>
              </h2>
              <dl className="mt-6 space-y-4 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">{t.gross}</dt>
                  <dd className="font-semibold tabular-nums">
                    {grossYield.toLocaleString(numberLocale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">{t.acquisition}</dt>
                  <dd className="font-semibold tabular-nums">
                    {acquisition.toLocaleString(numberLocale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">{t.holding}</dt>
                  <dd className="font-semibold tabular-nums">
                    {holding.toLocaleString(numberLocale)}%
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-t border-line pt-4">
                  <dt className="text-muted">{t.net}</dt>
                  <dd className="font-semibold tabular-nums">
                    {netYield.toLocaleString(numberLocale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%
                  </dd>
                </div>
              </dl>
            </div>
          </FadeRise>
        </section>

        <FadeRise>
          <section className="mt-8 rounded-[28px] border border-line bg-white p-6 shadow-card md:p-8">
            <h2 className="font-display text-3xl font-semibold tracking-tight">
              {t.context} <em className="font-editorial text-cobalt">{t.contextAccent}</em>
            </h2>
            {country === 'MA' && ipai ? (
              <div className="mt-5 space-y-2 text-sm leading-7 text-ink/80">
                <p>
                  {t.ipaiSource} {ipai.bulletin} · {ipai.period}. {cityName} : {t.ipaiIndex}{' '}
                  {ipai.indexGlobal ?? nationalIndex} · {t.qoq} {ipai.qoqPct > 0 ? '+' : ''}
                  {ipai.qoqPct}% · {t.yoy} {ipai.yoyPct != null ? `${ipai.yoyPct > 0 ? '+' : ''}${ipai.yoyPct}%` : '—'}.
                </p>
                <p>
                  {t.ipaiApartment} {ipai.apartmentQoqPct != null ? `${ipai.apartmentQoqPct > 0 ? '+' : ''}${ipai.apartmentQoqPct}%` : '—'} ·{' '}
                  {t.ipaiVilla} {ipai.villaQoqPct != null ? `${ipai.villaQoqPct > 0 ? '+' : ''}${ipai.villaQoqPct}%` : '—'} ·{' '}
                  {t.ipaiLand} {ipai.landQoqPct != null ? `${ipai.landQoqPct > 0 ? '+' : ''}${ipai.landQoqPct}%` : '—'}.
                </p>
                <p className="text-muted">{t.ipaiNote}</p>
              </div>
            ) : (
              <p className="mt-5 text-sm leading-7 text-ink/80">{t.dldNote}</p>
            )}
          </section>
        </FadeRise>

        <section className="mt-10">
          <SmartEstimateWidget
            locale={locale}
            zones={estimateZones}
            defaultCity={defaultCity}
            defaultZone={defaultZone}
            defaultType={defaultType}
            defaultSurface={defaultSurface}
          />
        </section>

        <section className="mt-14">
          <FadeRise>
            <h2 className="font-display text-3xl font-semibold tracking-tight">
              {t.homes} <em className="font-editorial text-cobalt">{t.homesAccent}</em>
            </h2>
          </FadeRise>
          {properties.length > 0 ? (
            <StaggerGrid className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {properties.map((property) => (
                <StaggerItem key={property.id}>
                  <PropertyCard property={property} />
                </StaggerItem>
              ))}
            </StaggerGrid>
          ) : (
            <div className="mt-6 rounded-[28px] border border-line bg-white p-10 text-center shadow-card">
              <p className="text-sm text-muted">{t.empty}</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <MagneticLink href="/vendre-express" className="bg-ink text-white shadow-[0_10px_30px_-12px_rgba(18,18,22,0.55)]">
                  {t.sell}
                </MagneticLink>
                <button type="button" onClick={() => window.print()} className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink shadow-card">
                  {locale === 'en' ? 'Print zone report' : locale === 'ar' ? 'اطبع تقرير المنطقة' : 'Imprimer le rapport de zone'}
                </button>
                <button type="button" onClick={() => void navigator.clipboard.writeText(window.location.href)} className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink shadow-card">
                  {locale === 'en' ? 'Copy link' : locale === 'ar' ? 'نسخ الرابط' : 'Copier le lien'}
                </button>
              </div>
            </div>
          )}
        </section>

        <section className="mt-14">
          <FadeRise>
            <h2 className="font-display text-3xl font-semibold tracking-tight">
              {t.faq} <em className="font-editorial text-cobalt">{t.faqAccent}</em>
            </h2>
          </FadeRise>
          <div className="mt-6 space-y-3">
            {faqs.map((item) => (
              <details key={item.question} className="rounded-[24px] border border-line bg-white p-5 shadow-card">
                <summary className="cursor-pointer font-semibold">{item.question}</summary>
                <p className="mt-3 text-sm leading-7 text-muted">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mt-14">
          <FadeRise>
            <h2 className="font-display text-3xl font-semibold tracking-tight">
              {t.nearby} <em className="font-editorial text-cobalt">{t.nearbyAccent}</em>
            </h2>
          </FadeRise>
          <StaggerGrid className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {nearby.map((item) => (
              <StaggerItem key={item.slug}>
                <Link href={item.href} className="block rounded-[24px] border border-line bg-white p-5 shadow-card transition hover:shadow-lift">
                  <p className="text-xs text-muted">{item.cityName}</p>
                  <p className="mt-1 font-semibold">{item.name}</p>
                  <p className="mt-2 text-sm tabular-nums">
                    {item.median.toLocaleString(numberLocale)} {item.currency}/m²
                  </p>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGrid>
          <div className="mt-10">
            <MagneticLink href="/sell" className="bg-ink text-white shadow-[0_10px_30px_-12px_rgba(18,18,22,0.55)]">
              {t.sell}
            </MagneticLink>
          </div>
        </section>
      </div>
    </>
  );
}
