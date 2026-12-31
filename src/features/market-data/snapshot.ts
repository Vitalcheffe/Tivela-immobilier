import { getMarketZones, getProperties, getSupabaseAdmin, toZoneMedian } from '@/lib/data';
import { getPublicMarketIntel } from '@/lib/market-intel/public';
import { currentPeriod, listingCellsFromProperties } from './stats';
import type { PriceSnapshotRow } from './heat';

export async function captureMonthlySnapshots(period = currentPeriod()): Promise<number> {
  const admin = getSupabaseAdmin();
  if (!admin) return 0;
  const [zones, properties, intel] = await Promise.all([getMarketZones(), getProperties(), getPublicMarketIntel()]);
  const rows: PriceSnapshotRow[] = [];

  for (const zone of zones.map(toZoneMedian)) {
    rows.push({
      period,
      city: zone.city,
      zone: zone.slug,
      intent: 'all',
      property_type: 'all',
      currency: zone.currency,
      price_per_sqm_median: zone.medianPricePerSqm,
      sample_count: zone.sampleCount,
      source: 'zone'
    });
  }

  for (const cell of listingCellsFromProperties(properties)) {
    rows.push({
      period,
      city: cell.city,
      zone: cell.zone,
      intent: cell.intent,
      property_type: cell.propertyType,
      currency: cell.currency === 'AED' ? 'AED' : 'MAD',
      price_per_sqm_median: cell.medianPricePerSqm,
      sample_count: cell.sampleCount,
      source: 'listings'
    });
  }

  for (const row of intel) {
    if (row.price_per_sqm_median == null) continue;
    rows.push({
      period: row.period || period,
      city: row.city,
      zone: row.zone,
      intent: 'sale',
      property_type: row.property_type,
      currency: row.currency === 'AED' ? 'AED' : 'MAD',
      price_per_sqm_median: row.price_per_sqm_median,
      sample_count: row.sample_count ?? 0,
      source: 'intel'
    });
  }

  await admin.from('market_price_snapshots').delete().eq('period', period);
  if (rows.length) {
    const { error } = await admin.from('market_price_snapshots').insert(
      rows.map((row) => ({
        period: row.period,
        country: row.currency === 'AED' ? 'AE' : 'MA',
        city: row.city,
        zone: row.zone,
        intent: row.intent,
        property_type: row.property_type,
        currency: row.currency,
        price_per_sqm_median: row.price_per_sqm_median,
        sample_count: row.sample_count,
        source: row.source
      }))
    );
    if (error) return 0;
  }
  return rows.length;
}
