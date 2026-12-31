import { getNationalIpai, ipaiAnchors, IPAI_PERIOD, IPAI_SOURCE } from '@/data/ipai-anchors';
import type { MarketZone } from '@/lib/types';

export interface MarketIndicatorCard {
  id: string;
  label: { fr: string; en: string; ar: string };
  value: string;
  unit: { fr: string; en: string; ar: string };
  source: string;
  period: string;
  note?: { fr: string; en: string; ar: string };
}

function signed(value: number): string {
  return `${value > 0 ? '+' : ''}${value}`;
}

function cityMedian(zones: MarketZone[], city: string): number | null {
  const rows = zones.filter((zone) => zone.city === city && zone.median_price_per_sqm > 0);
  if (!rows.length) return null;
  return Math.round(rows.reduce((sum, zone) => sum + zone.median_price_per_sqm, 0) / rows.length);
}

export function buildMarketIndicators(zones: MarketZone[]): MarketIndicatorCard[] {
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
      source: `${IPAI_SOURCE} · ${national.bulletin}`,
      period: IPAI_PERIOD,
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
      source: `${IPAI_SOURCE} · ${casa.bulletin}`,
      period: IPAI_PERIOD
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
      source: `${IPAI_SOURCE} · ${national.bulletin}`,
      period: IPAI_PERIOD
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
      value: casaMedian.toLocaleString('fr-FR'),
      unit: { fr: 'MAD/m² indicatif', en: 'MAD/m² indicative', ar: 'درهم/م² استرشادي' },
      source: 'Agrégat Tivela des zones publiées',
      period: zones.find((zone) => zone.city === 'casablanca')?.updated_at?.slice(0, 10) ?? 'zones publiées',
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
      value: dubaiMedian.toLocaleString('fr-FR'),
      unit: { fr: 'AED/m² indicatif', en: 'AED/m² indicative', ar: 'درهم إماراتي/م² استرشادي' },
      source: 'Agrégat Tivela des zones publiées à Dubaï',
      period: zones.find((zone) => zone.city === 'dubai')?.updated_at?.slice(0, 10) ?? 'zones publiées'
    });
  }

  cards.push({
    id: 'golden-visa',
    label: {
      fr: 'Seuil Golden Visa, résidence 10 ans',
      en: 'Golden Visa threshold, 10-year residency',
      ar: 'عتبة الإقامة الذهبية لعشر سنوات'
    },
    value: '2 000 000',
    unit: { fr: 'AED', en: 'AED', ar: 'درهم إماراتي' },
    source: 'UAE ICP — seuil public, Tivela ne délivre aucun visa',
    period: 'seuil en vigueur'
  });

  return cards;
}

export function snapshotLooksLikeIpaiPrice(source: string, unit: string): boolean {
  return /IPAI/i.test(source) && /MAD|m²|m2/i.test(unit);
}
