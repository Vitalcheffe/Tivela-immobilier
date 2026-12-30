import { absoluteUrl, localePath } from '@/lib/seo';
import { formatNumber } from '@/lib/currency';
import type { Locale } from '@/i18n/routing';
import type { ZoneMedian as MarketZone } from '@/lib/data';
import { zoneCityNameOf as zoneCityName, zoneNameOf as zoneName, zonePathOf as zonePath } from '@/lib/data';

const P10_Z = 1.2815515655446004;
const P25_Z = 0.6744897501960817;
const TAIL_RATIO = P10_Z / P25_Z;

export type ZoneFaq = { question: string; answer: string };

export function zonePercentiles(zone: MarketZone): { p10: number; p90: number } {
  const lowSpread = Math.max(0, zone.medianPricePerSqm - zone.p25PricePerSqm);
  const highSpread = Math.max(0, zone.p75PricePerSqm - zone.medianPricePerSqm);
  return {
    p10: Math.max(1, Math.round(zone.medianPricePerSqm - lowSpread * TAIL_RATIO)),
    p90: Math.round(zone.medianPricePerSqm + highSpread * TAIL_RATIO)
  };
}

export function zoneNetYield(zone: MarketZone): number {
  const acquisition = zone.country === 'MA' ? 6.6 : 4.5;
  const holding = zone.country === 'MA' ? 18 : 16;
  return Math.round(((zone.grossYieldPct * (1 - holding / 100)) / (1 + acquisition / 100)) * 10) / 10;
}

export function zoneFaqs(
  locale: Locale,
  zone: MarketZone,
  netYield: number
): ZoneFaq[] {
  const name = zoneName(zone, locale);
  const cityName = zoneCityName(zone, locale);
  const unit = zone.currency === 'MAD' ? 'MAD/m²' : 'AED/m²';
  const median = formatNumber(zone.medianPricePerSqm, locale);
  const { p10, p90 } = zonePercentiles(zone);
  const p10Label = formatNumber(p10, locale);
  const p90Label = formatNumber(p90, locale);
  const net = netYield.toFixed(1);
  const gross = zone.grossYieldPct.toFixed(1);

  if (locale === 'en') {
    return [
      {
        question: `What is the median price per sqm in ${name}, ${cityName}?`,
        answer: `The anonymised Tivela median for ${name} is ${median} ${unit}. The indicative P10–P90 range is ${p10Label}–${p90Label} ${unit}, derived from the published P25–P75 band. These figures are market aggregates, not listing prices or a contractual valuation.`
      },
      {
        question: `What net rental yield can I expect in ${name}?`,
        answer: `Indicative gross yield in ${name} is ${gross}%. After ${zone.country === 'MA' ? '6.6% Morocco acquisition costs' : '4.5% UAE DLD and trustee fees'} and holding costs, indicative net yield is ${net}%. Yields are not guaranteed.`
      },
      {
        question:
          zone.country === 'MA'
            ? `What notary and ANCFCC acquisition fees apply when buying in ${name}?`
            : `What DLD or ADM acquisition fees apply when buying in ${name}?`,
        answer:
          zone.country === 'MA'
            ? `In Morocco, a purchase in ${name}, ${cityName} typically carries about 6.6% acquisition costs covering notary, registration duties and land-registry (ANCFCC) formalities. The Tivela simulator details the notary schedule. Figures remain indicative.`
            : `In Dubai, a purchase in ${name} typically carries about 4.5% for Dubai Land Department (DLD) transfer and trustee fees. Abu Dhabi transfers use the Abu Dhabi Municipality (ADM) schedule. The Tivela simulator details both. Figures remain indicative.`
      }
    ];
  }

  if (locale === 'ar') {
    return [
      {
        question: `ما وسيط السعر للمتر المربع في ${name}، ${cityName}؟`,
        answer: `الوسيط المجهول لدى Tivela في ${name} هو ${median} ${unit}. النطاق الإرشادي من الشريحة 10 إلى 90 هو ${p10Label}–${p90Label} ${unit}، مستخلص من نطاق الربيع المنشور. هذه تجميعات سوقية وليست سعر إعلان أو تقييماً تعاقدياً.`
      },
      {
        question: `ما العائد الإيجاري الصافي المتوقع في ${name}؟`,
        answer: `العائد الإجمالي الإرشادي في ${name} هو ${gross}٪. بعد ${zone.country === 'MA' ? 'رسوم اقتناء المغرب 6.6٪' : 'رسوم دائرة الأراضي والأمين 4.5٪ في الإمارات'} وتكاليف الاحتفاظ، يبلغ العائد الصافي الإرشادي ${net}٪. العوائد غير مضمونة.`
      },
      {
        question:
          zone.country === 'MA'
            ? `ما رسوم الموثق والوكالة الوطنية للمحافظة العقارية عند الشراء في ${name}؟`
            : `ما رسوم دائرة الأراضي أو بلدية أبوظبي عند الشراء في ${name}؟`,
        answer:
          zone.country === 'MA'
            ? `في المغرب، يبلغ اقتناء عقار في ${name}، ${cityName} عادة نحو 6.6٪ تشمل الموثق ورسوم التسجيل وإجراءات المحافظة العقارية. يفصّل محاكي Tivela جدول الموثق. الأرقام إرشادية.`
            : `في دبي، يبلغ اقتناء عقار في ${name} عادة نحو 4.5٪ لرسوم نقل دائرة الأراضي وأتعاب الأمين. تحويلات أبوظبي تتبع جدول بلدية أبوظبي. يفصّل محاكي Tivela الجدولين. الأرقام إرشادية.`
      }
    ];
  }

  return [
    {
      question: `Quel est le prix médian au m² à ${name}, ${cityName} ?`,
      answer: `La médiane anonymisée Tivela pour ${name} est de ${median} ${unit}. La fourchette indicative P10–P90 est de ${p10Label}–${p90Label} ${unit}, dérivée de la bande P25–P75 publiée. Il s’agit d’agrégats de marché, pas d’un prix d’annonce ni d’une valorisation contractuelle.`
    },
    {
      question: `Quel rendement locatif net viser à ${name} ?`,
      answer: `Le rendement brut indicatif à ${name} est de ${gross} %. Après ${zone.country === 'MA' ? '6,6 % de frais d’acquisition au Maroc' : '4,5 % de frais DLD et trustee aux Émirats Arabes Unis'} et les coûts de détention, le rendement net indicatif est de ${net} %. Les rendements ne sont pas garantis.`
    },
    {
      question:
        zone.country === 'MA'
          ? `Quels frais de notaire et d’ANCFCC prévoir pour acheter à ${name} ?`
          : `Quels frais DLD ou ADM prévoir pour acheter à ${name} ?`,
      answer:
        zone.country === 'MA'
          ? `Au Maroc, un achat à ${name}, ${cityName} porte en général environ 6,6 % de frais d’acquisition : notaire, droits d’enregistrement et formalités de conservation foncière (ANCFCC). Le simulateur Tivela détaille le barème notarial. Les chiffres restent indicatifs.`
          : `À Dubaï, un achat à ${name} porte en général environ 4,5 % de frais de transfert Dubai Land Department (DLD) et d’honoraires trustee. Les mutations à Abu Dhabi suivent le barème de l’Abu Dhabi Municipality (ADM). Le simulateur Tivela détaille les deux. Les chiffres restent indicatifs.`
    }
  ];
}

export function buildZoneDatasetJsonLd(locale: Locale, zone: MarketZone, netYield: number) {
  const name = zoneName(zone, locale);
  const cityName = zoneCityName(zone, locale);
  const unit = zone.currency === 'MAD' ? 'MAD/m²' : 'AED/m²';
  const { p10, p90 } = zonePercentiles(zone);
  const url = absoluteUrl(localePath(locale, zonePath(zone)));
  const temporalCoverage = '2026-07-01/2026-09-30';

  return {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name:
      locale === 'en'
        ? `${name} residential price and yield dataset — ${cityName}`
        : locale === 'ar'
          ? `مجموعة أسعار وعائد ${name} — ${cityName}`
          : `Jeu de données prix et rendement ${name} — ${cityName}`,
    description:
      locale === 'en'
        ? `Anonymised Tivela Q3 2026 aggregates for ${name}, ${cityName}: median ${formatNumber(zone.medianPricePerSqm, locale)} ${unit}, indicative P10–P90 ${formatNumber(p10, locale)}–${formatNumber(p90, locale)} ${unit}, gross yield ${zone.grossYieldPct.toFixed(1)}%, net yield ${netYield.toFixed(1)}%. Indicative, not contractual.`
        : locale === 'ar'
          ? `تجميعات Tivela المجهولة للربع الثالث 2026 في ${name}، ${cityName}: الوسيط ${zone.medianPricePerSqm} ${unit}، نطاق إرشادي ${p10}–${p90} ${unit}، عائد إجمالي ${zone.grossYieldPct.toFixed(1)}٪، عائد صافٍ ${netYield.toFixed(1)}٪. إرشادي وغير تعاقدي.`
          : `Agrégats Tivela anonymisés T3 2026 pour ${name}, ${cityName} : médiane ${formatNumber(zone.medianPricePerSqm, locale)} ${unit}, fourchette indicative P10–P90 ${formatNumber(p10, locale)}–${formatNumber(p90, locale)} ${unit}, rendement brut ${zone.grossYieldPct.toFixed(1)} %, rendement net ${netYield.toFixed(1)} %. Indicatif, non contractuel.`,
    url,
    inLanguage: locale,
    temporalCoverage,
    spatialCoverage: {
      '@type': 'Place',
      name: `${name}, ${cityName}`,
      geo: {
        '@type': 'GeoCoordinates',
        latitude: zone.lat,
        longitude: zone.lng
      },
      address: {
        '@type': 'PostalAddress',
        addressLocality: cityName,
        addressCountry: zone.country
      }
    },
    creator: {
      '@type': 'Organization',
      name: 'Tivela Immobilier',
      url: absoluteUrl()
    },
    variableMeasured: [
      {
        '@type': 'PropertyValue',
        name: locale === 'en' ? 'Median price per sqm' : locale === 'ar' ? 'وسيط السعر للمتر المربع' : 'Prix médian au m²',
        value: zone.medianPricePerSqm,
        unitText: unit
      },
      {
        '@type': 'PropertyValue',
        name: locale === 'en' ? 'P10 price per sqm' : locale === 'ar' ? 'سعر المتر عند الشريحة 10' : 'Prix P10 au m²',
        value: p10,
        unitText: unit
      },
      {
        '@type': 'PropertyValue',
        name: locale === 'en' ? 'P90 price per sqm' : locale === 'ar' ? 'سعر المتر عند الشريحة 90' : 'Prix P90 au m²',
        value: p90,
        unitText: unit
      },
      {
        '@type': 'PropertyValue',
        name: locale === 'en' ? 'Gross rental yield' : locale === 'ar' ? 'العائد الإيجاري الإجمالي' : 'Rendement locatif brut',
        value: zone.grossYieldPct,
        unitText: '%'
      },
      {
        '@type': 'PropertyValue',
        name: locale === 'en' ? 'Net rental yield' : locale === 'ar' ? 'العائد الإيجاري الصافي' : 'Rendement locatif net',
        value: netYield,
        unitText: '%'
      }
    ],
    measurementTechnique:
      zone.country === 'MA'
        ? 'Anonymised Tivela neighbourhood aggregates; Morocco price movement referenced to BAM–ANCFCC IPAI T3-2026.'
        : 'Anonymised Tivela community aggregates converted to AED per sqm; Dubai Land Department as the Dubai transaction register of reference.'
  };
}
