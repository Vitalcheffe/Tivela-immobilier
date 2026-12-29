import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { PropertyCard } from '@/components/collection/PropertyCard';
import { SmartEstimateWidget } from '@/components/estimate/SmartEstimateWidget';
import { getProperties } from '@/lib/data';
import { buildMetadata, breadcrumbJsonLd, faqJsonLd, realEstateAgentJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import type { Locale } from '@/i18n/routing';
import { MARKET_ZONES, getMarketZone, getNearbyZones, zoneCityName, zoneName, zonePath } from '@/data/zones';
import { getIpaiAnchor, getNationalIpai } from '@/data/ipai-anchors';
import { formatNumber } from '@/lib/currency';

const LOCALES = ['fr', 'en', 'ar'] as const;

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => MARKET_ZONES.map((z) => ({ locale, city: z.city, zone: z.slug })));
}

function faqsFor(
  locale: Locale,
  name: string,
  cityName: string,
  median: string,
  unit: string,
  gross: string,
  net: string,
  country: 'MA' | 'AE'
) {
  if (locale === 'en') {
    return [
      {
        question: `What is the median price per sqm in ${name}, ${cityName}?`,
        answer: `The Tivela anonymised median for ${name} is ${median} ${unit}. It is a market aggregate, not a listing price.`
      },
      {
        question: `What gross and net yield can I expect in ${name}?`,
        answer: `Indicative gross yield is ${gross}%. After ${country === 'MA' ? '6.6% Morocco acquisition costs' : '4.5% Dubai DLD and trustee fees'} and holding costs, indicative net yield is ${net}%.`
      },
      {
        question: country === 'MA' ? `How does BAM–ANCFCC IPAI T3-2026 apply to ${cityName}?` : `How does DLD market context apply to ${name}?`,
        answer:
          country === 'MA'
            ? `IPAI is a repeat-sales index (base 100 = Q1 2006). It measures movement in ${cityName}, not the dirham level per sqm. Zone medians remain Tivela aggregates.`
            : `Dubai figures are anonymised Q3 2026 community medians converted to AED per sqm, with DLD as the transaction register of reference.`
      },
      {
        question: `Can I get a valuation for a specific home in ${name}?`,
        answer: `Use the Smart Estimate on this page, then list with verified Tivela agents or request an off-market valuation. Figures are indicative and not contractual.`
      }
    ];
  }
  if (locale === 'ar') {
    return [
      {
        question: `ما وسيط السعر للمتر المربع في ${name}، ${cityName}؟`,
        answer: `الوسيط المجهول لدى Tivela في ${name} هو ${median} ${unit}. وهو تجميع سوقي وليس سعر إعلان.`
      },
      {
        question: `ما العائد الإجمالي والصافي المتوقع في ${name}؟`,
        answer: `العائد الإجمالي الإرشادي ${gross}٪. بعد ${country === 'MA' ? 'رسوم اقتناء المغرب 6.6٪' : 'رسوم دائرة الأراضي والأمين 4.5٪ في دبي'} وتكاليف الاحتفاظ، يبلغ العائد الصافي الإرشادي ${net}٪.`
      },
      {
        question: country === 'MA' ? `كيف ينطبق مؤشر IPAI لبنك المغرب والوكالة الوطنية للمحافظة العقارية للربع الثالث 2026 على ${cityName}؟` : `كيف ينطبق سياق دائرة الأراضي على ${name}؟`,
        answer:
          country === 'MA'
            ? `مؤشر IPAI مؤشر مبيعات متكررة (الأساس 100 = الربع الأول 2006). يقيس الحركة في ${cityName} وليس مستوى الدرهم للمتر. تبقى متوسطات المناطق تجميعات Tivela.`
            : `أرقام دبي متوسطات مجتمعية مجهولة للربع الثالث 2026 محوّلة إلى درهم للمتر المربع، مع دائرة الأراضي كسجل معاملات مرجعي.`
      },
      {
        question: `هل يمكنني الحصول على تقييم لعقار محدد في ${name}؟`,
        answer: `استخدم التقدير الذكي في هذه الصفحة، ثم انشر مع وكلاء Tivela المعتمدين أو اطلب تقييماً خارج السوق. الأرقام إرشادية وغير تعاقدية.`
      }
    ];
  }
  return [
    {
      question: `Quel est le prix médian au m² à ${name}, ${cityName} ?`,
      answer: `La médiane anonymisée Tivela pour ${name} est de ${median} ${unit}. Il s’agit d’un agrégat de marché, pas d’un prix d’annonce.`
    },
    {
      question: `Quel rendement brut et net viser à ${name} ?`,
      answer: `Le rendement brut indicatif est de ${gross} %. Après ${country === 'MA' ? '6,6 % de frais d’acquisition au Maroc' : '4,5 % de frais DLD et trustee à Dubaï'} et les coûts de détention, le rendement net indicatif est de ${net} %.`
    },
    {
      question: country === 'MA' ? `Comment lire l’IPAI BAM–ANCFCC T3-2026 pour ${cityName} ?` : `Comment lire le contexte DLD pour ${name} ?`,
      answer:
        country === 'MA'
          ? `L’IPAI est un indice de ventes répétées (base 100 = T1 2006). Il mesure le mouvement à ${cityName}, pas le niveau en dirhams au m². Les médianes de zone restent des agrégats Tivela.`
          : `Les chiffres Dubaï sont des médianes de communauté T3 2026 anonymisées, converties en AED/m², avec le DLD comme registre de transactions de référence.`
    },
    {
      question: `Puis-je obtenir une valorisation pour un bien précis à ${name} ?`,
      answer: `Utilisez l’estimation intelligente de cette page, puis publiez avec des agents Tivela vérifiés ou demandez une valorisation off-market. Les chiffres sont indicatifs et non contractuels.`
    }
  ];
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string; city: string; zone: string }>;
}): Promise<Metadata> {
  const { locale, city, zone } = await params;
  const z = getMarketZone(city, zone);
  if (!z) return {};
  const loc = locale as Locale;
  const name = zoneName(z, loc);
  const cityName = zoneCityName(z, loc);
  const unit = z.currency === 'MAD' ? 'MAD/m²' : 'AED/m²';
  const title =
    loc === 'en'
      ? `${name} prices & yield — ${cityName} | Tivela`
      : loc === 'ar'
        ? `أسعار وعائد ${name} — ${cityName} | Tivela`
        : `Prix & rendement ${name} — ${cityName} | Tivela`;
  const description =
    loc === 'en'
      ? `${name}, ${cityName}: median ${formatNumber(z.medianPricePerSqm, 'en')} ${unit}, P25–P75 range, gross and net yield. Tivela market guide.`
      : loc === 'ar'
        ? `${name}، ${cityName}: الوسيط ${z.medianPricePerSqm} ${unit}، نطاق الربيع، العائد الإجمالي والصافي. دليل سوق Tivela.`
        : `${name}, ${cityName} : médiane ${formatNumber(z.medianPricePerSqm, 'fr')} ${unit}, fourchette P25–P75, rendement brut et net. Guide marché Tivela.`;
  return buildMetadata({
    title,
    description: description.slice(0, 160),
    path: zonePath(z),
    locale: loc
  });
}

export default async function MarketZonePage({
  params
}: {
  params: Promise<{ locale: string; city: string; zone: string }>;
}) {
  const { locale, city, zone } = await params;
  setRequestLocale(locale as Locale);
  const loc = locale as Locale;
  const z = getMarketZone(city, zone);
  if (!z) notFound();

  const t = await getTranslations({ locale, namespace: 'market' });
  const name = zoneName(z, loc);
  const cityName = zoneCityName(z, loc);
  const unit = z.currency === 'MAD' ? 'MAD/m²' : 'AED/m²';
  const nearby = getNearbyZones(z);
  const props = (await getProperties()).filter((p) => p.neighborhood_slug === z.slug);
  const ipai = z.country === 'MA' ? getIpaiAnchor(z.city) : null;
  const national = getNationalIpai();
  const acquisition = z.country === 'MA' ? 6.6 : 4.5;
  const holding = z.country === 'MA' ? 18 : 16;
  const netYield = Math.round(((z.grossYieldPct * (1 - holding / 100)) / (1 + acquisition / 100)) * 10) / 10;
  const faqs = faqsFor(
    loc,
    name,
    cityName,
    formatNumber(z.medianPricePerSqm, loc),
    unit,
    z.grossYieldPct.toFixed(1),
    netYield.toFixed(1),
    z.country
  );

  const p25 = z.p25PricePerSqm;
  const p75 = z.p75PricePerSqm;
  const span = Math.max(1, p75 - p25);
  const medianPos = Math.min(100, Math.max(0, ((z.medianPricePerSqm - p25) / span) * 100));

  const defaultType = z.assetClass === 'villa' || z.assetClass === 'land' ? 'villa' : 'apartment';

  return (
    <>
      <JsonLd
        data={[
          realEstateAgentJsonLd(),
          breadcrumbJsonLd([
            { name: 'Tivela', url: `/${locale}` },
            { name: t('title'), url: `/${locale}/marche` },
            { name: cityName, url: `/${locale}/marche` },
            { name, url: `/${locale}${zonePath(z)}` }
          ]),
          faqJsonLd(faqs)
        ]}
      />

      <header className="border-b border-line bg-white">
        <div className="mx-auto max-w-site px-4 py-12 md:px-6">
          <p className="text-sm font-semibold text-muted">{cityName}</p>
          <h1 className="mt-1 font-display text-4xl font-bold">{name}</h1>
          <p className="mt-4 max-w-3xl text-[16px] leading-7 text-ink/80">{z.description[loc]}</p>
          <div className="mt-6 flex flex-wrap gap-2 text-sm">
            <span className="border border-line px-3 py-1.5 tabular-nums">
              {t('hood_price')} {formatNumber(z.medianPricePerSqm, loc)} {unit}
            </span>
            <span className="border border-line px-3 py-1.5 tabular-nums">
              {t('hood_yield')} {z.grossYieldPct.toFixed(1)}%
            </span>
            <span className="border border-line px-3 py-1.5">
              n = {z.sampleCount} · {z.confidence}
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-site px-4 py-12 md:px-6">
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="border border-line p-6">
            <h2 className="font-display text-2xl font-semibold">{t('distribution')}</h2>
            <p className="mt-2 text-sm text-muted">
              P25 {formatNumber(p25, loc)} · {t('median')} {formatNumber(z.medianPricePerSqm, loc)} · P75 {formatNumber(p75, loc)} {unit}
            </p>
            <div className="relative mt-6 h-2 bg-surface">
              <div className="absolute inset-y-0 start-0 end-0 bg-ink/15" />
              <div className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink" style={{ insetInlineStart: `${medianPos}%` }} />
            </div>
            <p className="mt-4 text-sm text-muted">
              {t('yoy')} {z.yoyDeltaPct > 0 ? '+' : ''}
              {z.yoyDeltaPct.toFixed(1)}%
            </p>
          </div>
          <div className="border border-line p-6">
            <h2 className="font-display text-2xl font-semibold">{t('yield_breakdown')}</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted">{t('gross')}</dt>
                <dd className="font-semibold tabular-nums">{z.grossYieldPct.toFixed(1)}%</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">{t('acquisition')}</dt>
                <dd className="font-semibold tabular-nums">{acquisition}%</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">{t('holding')}</dt>
                <dd className="font-semibold tabular-nums">{holding}%</dd>
              </div>
              <div className="flex justify-between gap-4 border-t border-line pt-3">
                <dt className="text-muted">{t('net')}</dt>
                <dd className="font-semibold tabular-nums">{netYield.toFixed(1)}%</dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="mt-10 border border-line p-6">
          <h2 className="font-display text-2xl font-semibold">{t('context')}</h2>
          {z.country === 'MA' && ipai ? (
            <div className="mt-4 space-y-2 text-sm leading-6 text-ink/80">
              <p>
                {t('ipai_source')} {ipai.bulletin} · {ipai.period}. {cityName} : {t('ipai_index')}{' '}
                {ipai.indexGlobal ?? national.indexGlobal} · {t('qoq')} {ipai.qoqPct > 0 ? '+' : ''}
                {ipai.qoqPct}% · {t('yoy')} {ipai.yoyPct != null ? `${ipai.yoyPct > 0 ? '+' : ''}${ipai.yoyPct}%` : '—'}.
              </p>
              <p>
                {t('ipai_apartment')} {ipai.apartmentQoqPct != null ? `${ipai.apartmentQoqPct > 0 ? '+' : ''}${ipai.apartmentQoqPct}%` : '—'} ·{' '}
                {t('ipai_villa')} {ipai.villaQoqPct != null ? `${ipai.villaQoqPct > 0 ? '+' : ''}${ipai.villaQoqPct}%` : '—'} ·{' '}
                {t('ipai_land')} {ipai.landQoqPct != null ? `${ipai.landQoqPct > 0 ? '+' : ''}${ipai.landQoqPct}%` : '—'}.
              </p>
              <p className="text-muted">{t('ipai_note')}</p>
            </div>
          ) : (
            <p className="mt-4 text-sm leading-6 text-ink/80">{t('dld_note')}</p>
          )}
        </section>

        <section className="mt-10">
          <SmartEstimateWidget
            locale={loc}
            defaultCity={z.city}
            defaultZone={z.slug}
            defaultType={z.assetClass === 'land' ? 'terrain' : defaultType}
            defaultSurface={z.assetClass === 'land' ? 700 : z.assetClass === 'villa' ? 380 : 120}
          />
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold mb-6">{t('see_properties')}</h2>
          {props.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {props.map((p) => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
          ) : (
            <div className="border border-line p-8 text-center">
              <p className="text-sm text-muted">{t('no_properties')}</p>
              <Link href="/sell" className="btn-primary mt-5">{t('sell_cta')}</Link>
            </div>
          )}
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-semibold">{t('faq')}</h2>
          <div className="mt-6 space-y-4">
            {faqs.map((item) => (
              <details key={item.question} className="border border-line p-4">
                <summary className="cursor-pointer font-semibold">{item.question}</summary>
                <p className="mt-2 text-sm leading-6 text-muted">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-semibold">{t('nearby')}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {nearby.map((n) => (
              <Link key={n.slug} href={zonePath(n)} className="border border-line p-4 hover:border-ink">
                <p className="text-xs text-muted">{zoneCityName(n, loc)}</p>
                <p className="mt-1 font-semibold">{zoneName(n, loc)}</p>
                <p className="mt-2 text-sm tabular-nums">
                  {formatNumber(n.medianPricePerSqm, loc)} {n.currency}/m²
                </p>
              </Link>
            ))}
          </div>
          <div className="mt-8">
            <Link href="/sell" className="btn-primary">{t('sell_cta')}</Link>
          </div>
        </section>
      </div>
    </>
  );
}
