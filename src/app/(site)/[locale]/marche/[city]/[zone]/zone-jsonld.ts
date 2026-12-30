import { absoluteUrl, localePath } from '@/lib/seo';
import { formatNumber } from '@/lib/currency';
import type { Locale } from '@/i18n/routing';
import type { ZoneMedian as MarketZone } from '@/lib/data';
import { zoneCityNameOf as zoneCityName, zoneNameOf as zoneName, zonePathOf as zonePath } from '@/lib/data';

export type ZoneFaq = { question: string; answer: string };

function indicativeNote(locale: Locale, zone: MarketZone): string {
  if (zone.country !== 'MA') return '';
  if (locale === 'en') return ' These Moroccan prices and sample counts are indicative and are not tied to linked source listings.';
  if (locale === 'ar') return ' أسعار المغرب وأحجام العيّنات استرشادية وغير مرتبطة بإعلانات مصدر.';
  return ' Les prix et les tailles d’échantillon marocains sont indicatifs et ne sont pas reliés à des annonces sources.';
}

export function zoneFaqs(
  locale: Locale,
  zone: MarketZone
): ZoneFaq[] {
  const name = zoneName(zone, locale);
  const cityName = zoneCityName(zone, locale);
  const unit = zone.currency === 'MAD' ? 'MAD/m²' : 'AED/m²';
  const median = formatNumber(zone.medianPricePerSqm, locale);
  const gross = zone.grossYieldPct.toFixed(1);
  const note = indicativeNote(locale, zone);

  if (locale === 'en') {
    return [
      {
        question: `What is the median price per sqm in ${name}, ${cityName}?`,
        answer: `The anonymised Tivela median for ${name} is ${median} ${unit}. These figures are market aggregates, not listing prices or a contractual valuation.${note}`
      },
      {
        question: `What net rental yield can I expect in ${name}?`,
        answer: `Indicative gross yield in ${name} is ${gross}%. Net yield depends on editable charges in the Tivela cost tool. Yields are not guaranteed.`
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
        answer: `الوسيط المجهول لدى Tivela في ${name} هو ${median} ${unit}. هذه تجميعات سوقية وليست سعر إعلان أو تقييماً تعاقدياً.${note}`
      },
      {
        question: `ما العائد الإيجاري الصافي المتوقع في ${name}؟`,
        answer: `العائد الإجمالي الإرشادي في ${name} هو ${gross}٪. يعتمد العائد الصافي على رسوم قابلة للتعديل في أداة التكلفة لدى Tivela. العوائد غير مضمونة.`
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
      answer: `La médiane anonymisée Tivela pour ${name} est de ${median} ${unit}. Il s’agit d’agrégats de marché, pas d’un prix d’annonce ni d’une valorisation contractuelle.${note}`
    },
    {
      question: `Quel rendement locatif net viser à ${name} ?`,
      answer: `Le rendement brut indicatif à ${name} est de ${gross} %. Le rendement net dépend des charges modifiables dans l’outil de coût Tivela. Les rendements ne sont pas garantis.`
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

export function buildZoneDatasetJsonLd(locale: Locale, zone: MarketZone) {
  const name = zoneName(zone, locale);
  const cityName = zoneCityName(zone, locale);
  const unit = zone.currency === 'MAD' ? 'MAD/m²' : 'AED/m²';
  const url = absoluteUrl(localePath(locale, zonePath(zone)));
  const note = indicativeNote(locale, zone);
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
        ? `Anonymised Tivela aggregates for ${name}, ${cityName}: median ${formatNumber(zone.medianPricePerSqm, locale)} ${unit}, gross yield ${zone.grossYieldPct.toFixed(1)}%. Indicative, not contractual.${note}`
        : locale === 'ar'
          ? `تجميعات Tivela المجهولة في ${name}، ${cityName}: الوسيط ${zone.medianPricePerSqm} ${unit}، عائد إجمالي ${zone.grossYieldPct.toFixed(1)}٪. إرشادي وغير تعاقدي.${note}`
          : `Agrégats Tivela anonymisés pour ${name}, ${cityName} : médiane ${formatNumber(zone.medianPricePerSqm, locale)} ${unit}, rendement brut ${zone.grossYieldPct.toFixed(1)} %. Indicatif, non contractuel.${note}`,
    url,
    inLanguage: locale,
    license: absoluteUrl('/llms.txt'),
    isAccessibleForFree: true,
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
        name: locale === 'en' ? 'Gross rental yield' : locale === 'ar' ? 'العائد الإيجاري الإجمالي' : 'Rendement locatif brut',
        value: zone.grossYieldPct,
        unitText: '%'
      }
    ],
    measurementTechnique:
      zone.country === 'MA'
        ? 'Anonymised Tivela neighbourhood aggregates; Morocco price movement referenced to BAM–ANCFCC IPAI T3-2026.'
        : 'Anonymised Tivela community aggregates converted to AED per sqm; Dubai Land Department as the Dubai transaction register of reference.'
  };
}
