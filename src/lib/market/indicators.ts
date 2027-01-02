import { getNationalIpai, ipaiAnchors, IPAI_PERIOD, IPAI_SOURCE, ipaiPeriodLabel } from '@/data/ipai-anchors';
import { formatNumber } from '@/lib/currency';
import type { MarketZone } from '@/lib/types';

export interface MarketIndicatorCard {
  id: string;
  label: { fr: string; en: string; ar: string };
  value: string;
  unit: { fr: string; en: string; ar: string };
  source: { fr: string; en: string; ar: string };
  period: { fr: string; en: string; ar: string };
  note?: { fr: string; en: string; ar: string };
}

type IndicatorText = MarketIndicatorCard['source'];

/** Proper nouns (source name, bulletin number, ISO date) read the same in every locale. */
function same(text: string): IndicatorText {
  return { fr: text, en: text, ar: text };
}

const IPAI_PERIOD_LABEL: IndicatorText = {
  fr: IPAI_PERIOD,
  en: ipaiPeriodLabel(IPAI_PERIOD, 'en'),
  ar: ipaiPeriodLabel(IPAI_PERIOD, 'ar')
};

function publishedPeriod(zones: Pick<MarketZone, 'city' | 'updated_at'>[], city: string): IndicatorText {
  const day = zones.find((zone) => zone.city === city)?.updated_at?.slice(0, 10);
  return day ? same(day) : { fr: 'zones publiées', en: 'published zones', ar: 'مناطق منشورة' };
}

function signed(value: number): string {
  return `${value > 0 ? '+' : ''}${value}`;
}

function cityMedian(zones: Pick<MarketZone, 'city' | 'median_price_per_sqm'>[], city: string): number | null {
  const rows = zones.filter((zone) => zone.city === city && zone.median_price_per_sqm > 0);
  if (!rows.length) return null;
  return Math.round(rows.reduce((sum, zone) => sum + zone.median_price_per_sqm, 0) / rows.length);
}

export function buildMarketIndicators(zones: Pick<MarketZone, 'city' | 'median_price_per_sqm' | 'updated_at'>[], locale: 'fr' | 'en' | 'ar' = 'fr'): MarketIndicatorCard[] {
  const national = getNationalIpai();
  const casa = ipaiAnchors.find((row) => row.city === 'casablanca') ?? national;
  const cards: MarketIndicatorCard[] = [
    {
      id: 'ipai-national-yoy',
      label: {
        fr: 'IPAI national, variation annuelle',
        en: 'National IPAI, year-on-year',
        ar: 'مؤشر IPAI الوطني، التغير السنوي'
      },
      value: signed(national.yoyPct ?? 0),
      unit: { fr: '%', en: '%', ar: '٪' },
      source: same(`${IPAI_SOURCE} · ${national.bulletin}`),
      period: IPAI_PERIOD_LABEL,
      note: {
        fr: 'L’IPAI mesure le mouvement des prix, pas un niveau en MAD/m².',
        en: 'IPAI measures price movement, not a MAD/m² level.',
        ar: 'يقيس IPAI حركة الأسعار وليس مستوى الدرهم للمتر.'
      }
    },
    {
      id: 'ipai-casa-index',
      label: {
        fr: 'IPAI Casablanca, indice global',
        en: 'Casablanca IPAI, global index',
        ar: 'مؤشر IPAI للدار البيضاء'
      },
      value: String(casa.indexGlobal ?? '—'),
      unit: { fr: 'base 100 = T1 2006', en: 'base 100 = Q1 2006', ar: 'الأساس 100 = الربع الأول 2006' },
      source: same(`${IPAI_SOURCE} · ${casa.bulletin}`),
      period: IPAI_PERIOD_LABEL
    },
    {
      id: 'ipai-national-qoq',
      label: {
        fr: 'IPAI national, variation trimestrielle',
        en: 'National IPAI, quarter-on-quarter',
        ar: 'مؤشر IPAI الوطني، التغير الفصلي'
      },
      value: signed(national.qoqPct),
      unit: { fr: '%', en: '%', ar: '٪' },
      source: same(`${IPAI_SOURCE} · ${national.bulletin}`),
      period: IPAI_PERIOD_LABEL
    }
  ];

  const casaMedian = cityMedian(zones, 'casablanca');
  if (casaMedian) {
    cards.push({
      id: 'tivela-casa-median',
      label: {
        fr: 'Médiane Tivela Casablanca',
        en: 'Tivela Casablanca median',
        ar: 'وسيط تيڤيلا للدار البيضاء'
      },
      value: formatNumber(casaMedian, locale),
      unit: { fr: 'MAD/m² indicatif', en: 'MAD/m² indicative', ar: 'درهم/م² استرشادي' },
      source: {
        fr: 'Agrégat Tivela des zones publiées',
        en: 'Tivela aggregate of published zones',
        ar: 'تجميع تيڤيلا للمناطق المنشورة'
      },
      period: publishedPeriod(zones, 'casablanca'),
      note: {
        fr: 'Moyenne des médianes de quartiers publiés. Ce n’est pas un chiffre IPAI.',
        en: 'Average of published neighbourhood medians. This is not an IPAI figure.',
        ar: 'متوسط وسطاء الأحياء المنشورة. ليس رقم IPAI.'
      }
    });
  }

  const dubaiMedian = cityMedian(zones, 'dubai');
  if (dubaiMedian) {
    cards.push({
      id: 'tivela-dubai-median',
      label: {
        fr: 'Médiane Tivela Dubaï',
        en: 'Tivela Dubai median',
        ar: 'وسيط تيڤيلا لدبي'
      },
      value: formatNumber(dubaiMedian, locale),
      unit: { fr: 'AED/m² indicatif', en: 'AED/m² indicative', ar: 'درهم إماراتي/م² استرشادي' },
      source: {
        fr: 'Agrégat Tivela des zones publiées à Dubaï',
        en: 'Tivela aggregate of published Dubai zones',
        ar: 'تجميع تيڤيلا للمناطق المنشورة في دبي'
      },
      period: publishedPeriod(zones, 'dubai')
    });
  }

  cards.push({
    id: 'golden-visa',
    label: {
      fr: 'Seuil Golden Visa, résidence 10 ans',
      en: 'Golden Visa threshold, 10-year residency',
      ar: 'عتبة الإقامة الذهبية لعشر سنوات'
    },
    value: formatNumber(2_000_000, locale),
    unit: { fr: 'AED', en: 'AED', ar: 'درهم إماراتي' },
    source: {
      fr: 'UAE ICP — seuil public, Tivela ne délivre aucun visa',
      en: 'UAE ICP — public threshold, Tivela issues no visa',
      ar: 'الهيئة (ICP) — عتبة عامة، تيڤيلا لا تصدر أي تأشيرة'
    },
    period: { fr: 'seuil en vigueur', en: 'threshold in force', ar: 'العتبة السارية' }
  });

  return cards;
}

export function snapshotLooksLikeIpaiPrice(source: string, unit: string): boolean {
  return /IPAI/i.test(source) && /MAD|m²|m2/i.test(unit);
}
