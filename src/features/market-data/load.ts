import { getSupabase, getSupabaseAdmin, isSupabaseConfigured } from '@/lib/data';
import { cachePublicData } from '@/lib/data/public-cache';
import type { PublicIntelRow } from '@/lib/market-intel/public';
import { getPublicMarketIntel } from '@/lib/market-intel/public';
import type { PriceSnapshotRow } from './heat';
import type { ListingPriceCell } from './stats';

async function fetchListingPriceCells(): Promise<ListingPriceCell[]> {
  const supabase = getSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase.from('listing_price_public').select('*');
  if (error || !data) return [];
  return (data as Array<Record<string, unknown>>).map((row) => ({
    city: String(row.city ?? ''),
    zone: row.zone ? String(row.zone) : null,
    intent: (row.intent === 'rent' || row.intent === 'off_plan' ? row.intent : 'sale') as ListingPriceCell['intent'],
    propertyType: String(row.property_type ?? 'apartment'),
    currency: String(row.currency ?? 'MAD'),
    medianPricePerSqm: Math.round(Number(row.price_per_sqm_median) || 0),
    sampleCount: Number(row.sample_count) || 0
  }));
}

const loadListingPriceCells = cachePublicData('listing-price-cells', fetchListingPriceCells);

export async function getListingPriceCells(): Promise<ListingPriceCell[]> {
  if (!isSupabaseConfigured()) return [];
  return loadListingPriceCells();
}

async function fetchPriceSnapshots(period?: string): Promise<PriceSnapshotRow[]> {
  const supabase = getSupabase();
  if (!supabase) return [];
  let query = supabase.from('market_price_snapshots').select('*').order('period', { ascending: true });
  if (period) query = query.eq('period', period);
  const { data, error } = await query;
  if (error || !data) return [];
  return data as PriceSnapshotRow[];
}

const loadPriceSnapshots = cachePublicData('price-snapshots', fetchPriceSnapshots);

export async function getPriceSnapshots(period?: string): Promise<PriceSnapshotRow[]> {
  if (!isSupabaseConfigured()) return [];
  return loadPriceSnapshots(period);
}

const loadMarketIntelRows = cachePublicData('market-intel-rows', (city?: string) => getPublicMarketIntel(city));

export async function getMarketIntelRows(city?: string): Promise<PublicIntelRow[]> {
  if (!isSupabaseConfigured()) return [];
  return loadMarketIntelRows(city);
}

export async function upsertPriceSnapshots(rows: PriceSnapshotRow[]): Promise<number> {
  const admin = getSupabaseAdmin();
  if (!admin || rows.length === 0) return 0;
  const { error } = await admin.from('market_price_snapshots').upsert(rows, {
    onConflict: 'period,city,zone,intent,property_type,source'
  });
  if (error) {
    for (const row of rows) {
      await admin.from('market_price_snapshots').insert(row);
    }
  }
  return rows.length;
}
