import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { getProperties } from '@/lib/data';
import { buildMetadata, breadcrumbJsonLd, faqJsonLd, realEstateAgentJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import type { Locale } from '@/i18n/routing';
import { MARKET_ZONES, getMarketZone, getNearbyZones, zoneCityName, zoneName, zonePath } from '@/data/zones';
import { getIpaiAnchor, getNationalIpai } from '@/data/ipai-anchors';
import { formatNumber } from '@/lib/currency';
import { MarketZoneExperience } from './MarketZoneExperience';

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
        answer: `Indicative gross yield is ${gross}%. After ${country === 'MA' ? '6.6% Morocco acquisition costs' : '4.5% UAE DLD and trustee fees'} and holding costs, indicative net yield is ${net}%.`
      },
      {
        question: country === 'MA' ? `How does BAM–ANCFCC IPAI T3-2026 apply to ${cityName}?` : `How does DLD market context apply to ${name}?`,
        answer:
          country === 'MA'
            ? `IPAI is a repeat-sales index (base 100 = Q1 2006). It measures movement in ${cityName}, not the dirham level per sqm. Zone medians remain Tivela aggregates.`
            : `United Arab Emirates figures are anonymised Q3 2026 community medians converted to AED per sqm, with DLD as the transaction register of reference for Dubai.`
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
        answer: `العائد الإجمالي الإرشادي ${gross}٪. بعد ${country === 'MA' ? 'رسوم اقتناء المغرب 6.6٪' : 'رسوم دائرة الأراضي والأمين 4.5٪ في الإمارات'} وتكاليف الاحتفاظ، يبلغ العائد الصافي الإرشادي ${net}٪.`
      },
      {
        question: country === 'MA' ? `كيف ينطبق مؤشر IPAI لبنك المغرب والوكالة الوطنية للمحافظة العقارية للربع الثالث 2026 على ${cityName}؟` : `كيف ينطبق سياق دائرة الأراضي على ${name}؟`,
        answer:
          country === 'MA'
            ? `مؤشر IPAI مؤشر مبيعات متكررة (الأساس 100 = الربع الأول 2006). يقيس الحركة في ${cityName} وليس مستوى الدرهم للمتر. تبقى متوسطات المناطق تجميعات Tivela.`
            : `أرقام الإمارات متوسطات مجتمعية مجهولة للربع الثالث 2026 محوّلة إلى درهم للمتر المربع، مع دائرة الأراضي كسجل معاملات مرجعي لدبي.`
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
      answer: `Le rendement brut indicatif est de ${gross} %. Après ${country === 'MA' ? '6,6 % de frais d’acquisition au Maroc' : '4,5 % de frais DLD et trustee aux Émirats Arabes Unis'} et les coûts de détention, le rendement net indicatif est de ${net} %.`
    },
    {
      question: country === 'MA' ? `Comment lire l’IPAI BAM–ANCFCC T3-2026 pour ${cityName} ?` : `Comment lire le contexte DLD pour ${name} ?`,
      answer:
        country === 'MA'
          ? `L’IPAI est un indice de ventes répétées (base 100 = T1 2006). Il mesure le mouvement à ${cityName}, pas le niveau en dirhams au m². Les médianes de zone restent des agrégats Tivela.`
          : `Les chiffres des Émirats Arabes Unis sont des médianes de communauté T3 2026 anonymisées, converties en AED/m², avec le DLD comme registre de transactions de référence à Dubaï.`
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
      ? `${name}, ${cityName}: median ${formatNumber(z.medianPricePerSqm, 'en')} ${unit}, P25–P75 range, gross and net yield. Tivela market guide for Morocco and the United Arab Emirates.`
      : loc === 'ar'
        ? `${name}، ${cityName}: الوسيط ${z.medianPricePerSqm} ${unit}، نطاق الربيع، العائد الإجمالي والصافي. دليل سوق Tivela للمغرب والإمارات.`
        : `${name}, ${cityName} : médiane ${formatNumber(z.medianPricePerSqm, 'fr')} ${unit}, fourchette P25–P75, rendement brut et net. Guide marché Tivela Maroc & Émirats Arabes Unis.`;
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
  const defaultType = z.assetClass === 'land' ? 'terrain' : z.assetClass === 'villa' ? 'villa' : 'apartment';
  const marketTitle = loc === 'ar' ? 'السوق' : loc === 'en' ? 'Market' : 'Marché';

  return (
    <>
      <JsonLd
        data={[
          realEstateAgentJsonLd(),
          breadcrumbJsonLd([
            { name: 'Tivela', url: `/${locale}` },
            { name: marketTitle, url: `/${locale}/marche` },
            { name: cityName, url: `/${locale}/marche` },
            { name, url: `/${locale}${zonePath(z)}` }
          ]),
          faqJsonLd(faqs)
        ]}
      />
      <MarketZoneExperience
        locale={loc}
        name={name}
        cityName={cityName}
        description={z.description[loc]}
        unit={unit}
        median={z.medianPricePerSqm}
        p25={p25}
        p75={p75}
        medianPos={medianPos}
        grossYield={z.grossYieldPct}
        netYield={netYield}
        yoyDelta={z.yoyDeltaPct}
        sampleCount={z.sampleCount}
        confidence={z.confidence}
        acquisition={acquisition}
        holding={holding}
        country={z.country}
        ipai={
          ipai
            ? {
                bulletin: ipai.bulletin,
                period: ipai.period,
                indexGlobal: ipai.indexGlobal,
                qoqPct: ipai.qoqPct,
                yoyPct: ipai.yoyPct,
                apartmentQoqPct: ipai.apartmentQoqPct,
                villaQoqPct: ipai.villaQoqPct,
                landQoqPct: ipai.landQoqPct
              }
            : null
        }
        nationalIndex={national.indexGlobal}
        properties={props}
        faqs={faqs}
        nearby={nearby.map((n) => ({
          slug: n.slug,
          href: zonePath(n),
          cityName: zoneCityName(n, loc),
          name: zoneName(n, loc),
          median: n.medianPricePerSqm,
          currency: n.currency
        }))}
        defaultCity={z.city}
        defaultZone={z.slug}
        defaultType={defaultType}
        defaultSurface={z.assetClass === 'land' ? 700 : z.assetClass === 'villa' ? 380 : 120}
        heroImage={z.country === 'AE' ? '/media/editorial/dubai-marina.jpg' : '/media/editorial/villa-lumen.jpg'}
      />
    </>
  );
}
