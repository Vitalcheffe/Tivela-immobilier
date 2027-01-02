/**
 * Official BAM–ANCFCC IPAI city anchors, T3-2026.
 * IPAI is a repeat-sales index (base 100 = T1 2006). It measures price
 * movement, not the dirham level per m². Zone medians live in morocco-zones.ts.
 *
 * Sources: Bank Al-Maghrib / ANCFCC bulletin IPAI n° 68 (T3 2026);
 * city index levels as published in the T3-2026 series (base 100 = T1 2006).
 */

export type IpaiCitySlug =
  | 'national'
  | 'casablanca'
  | 'rabat'
  | 'marrakech'
  | 'tanger'
  | 'agadir'
  | 'fes'
  | 'meknes'
  | 'oujda'
  | 'kenitra'
  | 'el-jadida';

export interface IpaiCityAnchor {
  city: IpaiCitySlug;
  period: 'T3-2026';
  source: 'BAM–ANCFCC IPAI';
  bulletin: 'IPAI n° 68';
  /** Global all-assets index, base 100 = T1 2006. Null for the national series when unused. */
  indexGlobal: number | null;
  indexApartment: number | null;
  qoqPct: number;
  yoyPct: number | null;
  residentialQoqPct: number | null;
  apartmentQoqPct: number | null;
  villaQoqPct: number | null;
  landQoqPct: number | null;
  transactionsQoqPct: number | null;
}

export const IPAI_PERIOD = 'T3-2026' as const;
export const IPAI_SOURCE = 'BAM–ANCFCC IPAI' as const;

const IPAI_QUARTER_AR = ['الأول', 'الثاني', 'الثالث', 'الرابع'] as const;

/** Locale rendering of an IPAI period stored in French notation, e.g. 'T3-2026'. */
export function ipaiPeriodLabel(period: string, locale: 'fr' | 'en' | 'ar'): string {
  const match = /^T([1-4])-(\d{4})$/.exec(period);
  if (!match || locale === 'fr') return period;
  const [, quarter, year] = match;
  return locale === 'ar' ? `الربع ${IPAI_QUARTER_AR[Number(quarter) - 1]} ${year}` : `Q${quarter}-${year}`;
}

export const ipaiAnchors: IpaiCityAnchor[] = [
  {
    city: 'national',
    period: 'T3-2026',
    source: 'BAM–ANCFCC IPAI',
    bulletin: 'IPAI n° 68',
    indexGlobal: 107.36,
    indexApartment: null,
    qoqPct: 0.1,
    yoyPct: -0.2,
    residentialQoqPct: 0.2,
    apartmentQoqPct: 0.3,
    villaQoqPct: -1.5,
    landQoqPct: 0.2,
    transactionsQoqPct: -10.6
  },
  {
    city: 'casablanca',
    period: 'T3-2026',
    source: 'BAM–ANCFCC IPAI',
    bulletin: 'IPAI n° 68',
    indexGlobal: 102.5,
    indexApartment: 102.6,
    qoqPct: -0.4,
    yoyPct: -0.1,
    residentialQoqPct: -0.2,
    apartmentQoqPct: -0.1,
    villaQoqPct: -5.6,
    landQoqPct: -1.3,
    transactionsQoqPct: -14.2
  },
  {
    city: 'rabat',
    period: 'T3-2026',
    source: 'BAM–ANCFCC IPAI',
    bulletin: 'IPAI n° 68',
    indexGlobal: 111.8,
    indexApartment: 112.9,
    qoqPct: 1.1,
    yoyPct: -2.1,
    residentialQoqPct: 1.2,
    apartmentQoqPct: 1.6,
    villaQoqPct: -7.5,
    landQoqPct: 5.2,
    transactionsQoqPct: -18.2
  },
  {
    city: 'marrakech',
    period: 'T3-2026',
    source: 'BAM–ANCFCC IPAI',
    bulletin: 'IPAI n° 68',
    indexGlobal: 108.4,
    indexApartment: 110.4,
    qoqPct: 0.1,
    yoyPct: 0.5,
    residentialQoqPct: 0.4,
    apartmentQoqPct: 0.3,
    villaQoqPct: 0.7,
    landQoqPct: -1.6,
    transactionsQoqPct: -26.8
  },
  {
    city: 'tanger',
    period: 'T3-2026',
    source: 'BAM–ANCFCC IPAI',
    bulletin: 'IPAI n° 68',
    indexGlobal: 114.0,
    indexApartment: 109.4,
    qoqPct: -0.7,
    yoyPct: -0.7,
    residentialQoqPct: 0.2,
    apartmentQoqPct: 0.2,
    villaQoqPct: 3.5,
    landQoqPct: -5.0,
    transactionsQoqPct: -22.6
  },
  {
    city: 'agadir',
    period: 'T3-2026',
    source: 'BAM–ANCFCC IPAI',
    bulletin: 'IPAI n° 68',
    indexGlobal: 108.1,
    indexApartment: 114.1,
    qoqPct: 0.2,
    yoyPct: 0.3,
    residentialQoqPct: null,
    apartmentQoqPct: -1.0,
    villaQoqPct: 2.2,
    landQoqPct: 3.3,
    transactionsQoqPct: -11.2
  },
  {
    city: 'fes',
    period: 'T3-2026',
    source: 'BAM–ANCFCC IPAI',
    bulletin: 'IPAI n° 68',
    indexGlobal: 109.4,
    indexApartment: 109.2,
    qoqPct: -0.2,
    yoyPct: 0.4,
    residentialQoqPct: null,
    apartmentQoqPct: 0.4,
    villaQoqPct: 3.1,
    landQoqPct: -0.6,
    transactionsQoqPct: -3.1
  },
  {
    city: 'meknes',
    period: 'T3-2026',
    source: 'BAM–ANCFCC IPAI',
    bulletin: 'IPAI n° 68',
    indexGlobal: 108.8,
    indexApartment: 107.2,
    qoqPct: -0.5,
    yoyPct: -1.1,
    residentialQoqPct: null,
    apartmentQoqPct: -0.3,
    villaQoqPct: 3.0,
    landQoqPct: -1.6,
    transactionsQoqPct: -13.3
  },
  {
    city: 'oujda',
    period: 'T3-2026',
    source: 'BAM–ANCFCC IPAI',
    bulletin: 'IPAI n° 68',
    indexGlobal: 100.0,
    indexApartment: 99.2,
    qoqPct: 0.6,
    yoyPct: 0.9,
    residentialQoqPct: null,
    apartmentQoqPct: 0.0,
    villaQoqPct: -2.8,
    landQoqPct: -2.6,
    transactionsQoqPct: 12.6
  },
  {
    city: 'kenitra',
    period: 'T3-2026',
    source: 'BAM–ANCFCC IPAI',
    bulletin: 'IPAI n° 68',
    indexGlobal: 107.0,
    indexApartment: 110.0,
    qoqPct: 0.2,
    yoyPct: 0.5,
    residentialQoqPct: null,
    apartmentQoqPct: 1.1,
    villaQoqPct: 3.8,
    landQoqPct: 0.6,
    transactionsQoqPct: 0.5
  },
  {
    city: 'el-jadida',
    period: 'T3-2026',
    source: 'BAM–ANCFCC IPAI',
    bulletin: 'IPAI n° 68',
    indexGlobal: 99.5,
    indexApartment: 93.3,
    qoqPct: 2.2,
    yoyPct: 0.1,
    residentialQoqPct: null,
    apartmentQoqPct: 0.5,
    villaQoqPct: -5.6,
    landQoqPct: 1.5,
    transactionsQoqPct: -1.6
  }
];

const CITY_ALIAS: Record<string, IpaiCitySlug> = {
  national: 'national',
  casablanca: 'casablanca',
  rabat: 'rabat',
  marrakech: 'marrakech',
  tanger: 'tanger',
  agadir: 'agadir',
  fes: 'fes',
  meknes: 'meknes',
  oujda: 'oujda',
  kenitra: 'kenitra',
  'el-jadida': 'el-jadida',
  mohammedia: 'casablanca'
};

export function getIpaiAnchor(city: string): IpaiCityAnchor {
  const slug = CITY_ALIAS[city] ?? 'national';
  return ipaiAnchors.find((a) => a.city === slug) ?? ipaiAnchors[0];
}

export function publishedIpaiForCity(city: string): IpaiCityAnchor | null {
  if (!(city in CITY_ALIAS) || city === 'national') return null;
  return getIpaiAnchor(city);
}

export function getNationalIpai(): IpaiCityAnchor {
  return ipaiAnchors[0];
}
