import { getSupabase } from '@/lib/data';

export interface PublicIntelRow {
  city: string;
  zone: string | null;
  property_type: string;
  country: string;
  currency: string;
  price_per_sqm_median: number | null;
  listing_volume: number | null;
  sample_count: number | null;
  trend_pct: number | null;
  period: string | null;
  collected_at: string | null;
}

export async function getPublicMarketIntel(city?: string): Promise<PublicIntelRow[]> {
  const supabase = getSupabase();
  if (!supabase) return [];
  let query = supabase.from('market_intel_public').select('*').order('city', { ascending: true });
  if (city) query = query.eq('city', city);
  const { data, error } = await query;
  if (error || !data) return [];
  return data as PublicIntelRow[];
}
