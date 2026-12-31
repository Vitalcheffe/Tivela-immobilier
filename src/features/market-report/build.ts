import { getMarketZones, toZoneMedian, type ZoneMedian } from '@/lib/data';
import { getPublicMarketIntel, type PublicIntelRow } from '@/lib/market-intel/public';
import { getListingPriceCells, getPriceSnapshots } from '@/features/market-data/load';
import { currentPeriod } from '@/features/market-data/stats';
import { zoneIndexable } from '@/features/quartiers/indexable';
import type { MarketZone } from '@/lib/types';

export interface ReportZoneRow {
  slug: string;
  city: string;
  name: { fr: string; en: string; ar: string };
  cityLabel: { fr: string; en: string; ar: string };
  country: 'MA' | 'AE';
  currency: string;
  medianPricePerSqm: number;
  yoyDeltaPct: number;
  grossYieldPct: number;
  sampleCount: number;
  source: string | null;
}

export interface MarketReportPayload {
  period: string;
  generatedAt: string;
  zoneCount: number;
  indexableCount: number;
  listingCells: number;
  intelRows: number;
  insufficient: string[];
  morocco: ReportZoneRow[];
  dubai: ReportZoneRow[];
  moversUp: ReportZoneRow[];
  moversDown: ReportZoneRow[];
  intel: PublicIntelRow[];
  notes: { fr: string; en: string; ar: string };
}

function toRow(zone: ZoneMedian, source: string | null): ReportZoneRow {
  return {
    slug: zone.slug,
    city: zone.city,
    name: zone.name,
    cityLabel: zone.cityLabel,
    country: zone.country,
    currency: zone.currency,
    medianPricePerSqm: zone.medianPricePerSqm,
    yoyDeltaPct: zone.yoyDeltaPct,
    grossYieldPct: zone.grossYieldPct,
    sampleCount: zone.sampleCount,
    source
  };
}

export async function buildMarketReport(period = currentPeriod()): Promise<MarketReportPayload> {
  const [zones, intel, listings, snapshots] = await Promise.all([
    getMarketZones(),
    getPublicMarketIntel(),
    getListingPriceCells(),
    getPriceSnapshots(period)
  ]);
  const medians = zones.map(toZoneMedian);
  const indexable = zones.filter(zoneIndexable);
  const morocco = medians.filter((zone) => zone.country === 'MA').map((zone) => toRow(zone, zones.find((item) => item.slug === zone.slug)?.source ?? null));
  const dubai = medians.filter((zone) => zone.city === 'dubai').map((zone) => toRow(zone, zones.find((item) => item.slug === zone.slug)?.source ?? null));
  const ranked = [...morocco, ...dubai].filter((row) => row.sampleCount >= 20);
  const moversUp = [...ranked].sort((a, b) => b.yoyDeltaPct - a.yoyDeltaPct).slice(0, 5);
  const moversDown = [...ranked].sort((a, b) => a.yoyDeltaPct - b.yoyDeltaPct).slice(0, 5);
  const insufficient: string[] = [];
  if (listings.length === 0) insufficient.push('listings');
  if (intel.every((row) => (row.sample_count ?? 0) < 8)) insufficient.push('intel');
  if (snapshots.length === 0) insufficient.push('history');

  return {
    period,
    generatedAt: new Date().toISOString(),
    zoneCount: zones.length,
    indexableCount: indexable.length,
    listingCells: listings.length,
    intelRows: intel.length,
    insufficient,
    morocco,
    dubai,
    moversUp,
    moversDown,
    intel,
    notes: {
      fr: 'Chiffres indicatifs. Médianes de zone Tivela, agrégats market_intel lorsqu’ils sont assez fournis, annonces publiées Tivela sinon. Aucun volume n’est inventé.',
      en: 'Indicative figures. Tivela zone medians, market_intel aggregates when the sample is large enough, otherwise published Tivela listings. No volume is invented.',
      ar: 'أرقام استرشادية. متوسطات مناطق Tivela ومجاميع market_intel عندما تكون العينة كافية، وإلا الإعلانات المنشورة. لا يُختلق أي حجم.'
    }
  };
}

export function reportHasPublishableData(payload: MarketReportPayload): boolean {
  return payload.zoneCount > 0;
}

export type { MarketZone };
