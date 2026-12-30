/**
 * Seed de la table `market_zones` — migre les 56 agrégats de zone
 * (47 Maroc + 9 Dubaï) depuis les fichiers de référence src/data/*.ts
 * vers la base Supabase. Source de vérité APRÈS ce seed : la table.
 * Les fichiers .ts deviennent des sources de seed, pas des sources runtime.
 *
 * Usage : NEXT_PUBLIC_SUPABASE_URL=… SUPABASE_SERVICE_ROLE_KEY=… npm run seed:zones
 */

import { createClient } from '@supabase/supabase-js';
// Corridor complet : Maroc (47) + Émirats arabes unis (15 — Dubaï, Abu Dhabi,
// Charjah, Ras Al Khaimah). Plus de "carte monde" : deux hubs réels seulement.
import { moroccoZones } from '../src/data/morocco-zones';
import { uaeZones } from '../src/data/uae-zones';

const MARKET_ZONES = [...moroccoZones, ...uaeZones];

type ZoneRow = {
  id: string;
  slug: string;
  city: string;
  city_label_fr: string;
  city_label_en: string;
  city_label_ar: string;
  country: string;
  emirate: string | null;
  emirate_label_fr: string | null;
  emirate_label_en: string | null;
  emirate_label_ar: string | null;
  name_fr: string;
  name_en: string;
  name_ar: string;
  currency: string;
  asset_class: string;
  median_price_per_sqm: number;
  p25_price_per_sqm: number;
  p75_price_per_sqm: number;
  gross_yield_pct: number | null;
  yoy_delta_pct: number | null;
  sample_count: number | null;
  confidence: string;
  transfer_fee_rate: number | null;
  lat: number;
  lng: number;
  nearby_slugs: string[];
  description_fr: string;
  description_en: string;
  description_ar: string;
};

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error('Variables manquantes : NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
  }
  const supabase = createClient(url, key, { auth: { persistSession: false } });

  const rows: ZoneRow[] = MARKET_ZONES.map((z, i) => {
    const uae = z as typeof z & {
      emirate?: string;
      emirateLabel?: { fr: string; en: string; ar: string };
      transferFeeRate?: number;
    };
    return {
      id: `z${String(i + 1).padStart(2, '0')}`,
      slug: z.slug,
      city: z.city,
      city_label_fr: z.cityLabel.fr,
      city_label_en: z.cityLabel.en,
      city_label_ar: z.cityLabel.ar,
      country: z.country,
      emirate: uae.emirate ?? null,
      emirate_label_fr: uae.emirateLabel?.fr ?? null,
      emirate_label_en: uae.emirateLabel?.en ?? null,
      emirate_label_ar: uae.emirateLabel?.ar ?? null,
      name_fr: z.name.fr,
      name_en: z.name.en,
      name_ar: z.name.ar,
      currency: z.currency,
      asset_class: z.assetClass,
      median_price_per_sqm: z.medianPricePerSqm,
      p25_price_per_sqm: z.p25PricePerSqm,
      p75_price_per_sqm: z.p75PricePerSqm,
      gross_yield_pct: z.grossYieldPct,
      yoy_delta_pct: z.yoyDeltaPct,
      sample_count: z.sampleCount,
      confidence: z.confidence,
      transfer_fee_rate: uae.transferFeeRate ?? null,
      lat: z.lat,
      lng: z.lng,
      nearby_slugs: z.nearbySlugs,
      description_fr: z.description.fr,
      description_en: z.description.en,
      description_ar: z.description.ar
    };
  });

  const { error } = await supabase.from('market_zones').upsert(rows, { onConflict: 'slug' });
  if (error) throw new Error(error.message);
  console.log(`✓ market_zones — ${rows.length} zones upsertées (Maroc + EAU).`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
