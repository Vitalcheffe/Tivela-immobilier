/**
 * Tivela — Couche d'accès aux données de production.
 *
 * Règle d'or : ZÉRO donnée de démo ne franchit cette frontière.
 * - Requêtes Supabase uniquement ; les lignes is_demo = true sont exclues de
 *   toutes les requêtes publiques (elles ne servent qu'aux salles de démo
 *   explicitement token-gated, via getDemoProperty).
 * - Aucun fallback vers des fichiers de seed côté runtime : si la base est vide,
 *   les pages affichent leurs états vides guidés. Le seeding est un outil
 *   opérateur (scripts/seed.ts), jamais un comportement applicatif.
 * - Exception unique : en développement local (`next dev`), un catalogue
 *   d'exemple étiqueté peut s'afficher si la base est vide. Il est coupé dès
 *   que NODE_ENV ou VERCEL_ENV vaut production/preview.
 */

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  AiConversation,
  DeveloperProject,
  Lead,
  MarketSnapshot,
  MarketZone,
  Neighborhood,
  Property,
  PublicAgency,
  TrojanDemo
} from '../types';
import { DEV_NEIGHBORHOODS, DEV_PROGRAMMES, DEV_PROPERTIES, isDevCatalogEnabled } from './dev-catalog';
import { fixtureListingBySlug, fixtureListings, fixtureProjectBySlug, fixtureProjects } from '@/features/catalogue/fixture';
import { isCatalogueFixtureEnabled } from '@/features/catalogue/fixture-flag';
import { cachePublicData } from './public-cache';

function withDevCatalog<T>(live: T[], sample: T[]): T[] {
  if (live.length > 0) return live;
  if (!isDevCatalogEnabled()) return live;
  return sample;
}

function withFixtureCatalog<T>(live: T[], fixture: T[]): T[] {
  if (live.length > 0) return live;
  if (!isCatalogueFixtureEnabled() || fixture.length === 0) return live;
  return fixture;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string
  );
}

export function getSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

/* ------------------------------------------------------------------ */
/* Biens — catalogue public : lignes réelles uniquement.              */
/* ------------------------------------------------------------------ */

export async function getProperties(): Promise<Property[]> {
  const supabase = getSupabase();
  if (!supabase) return withFixtureCatalog(withDevCatalog([], DEV_PROPERTIES), fixtureListings());
  const published = await supabase
    .from('properties')
    .select('*')
    .eq('is_demo', false)
    .eq('listing_state', 'published')
    .order('featured', { ascending: false })
    .order('created_at', { ascending: false });
  const fallback = published.error
    ? await supabase
        .from('properties')
        .select('*')
        .eq('is_demo', false)
        .order('featured', { ascending: false })
        .order('created_at', { ascending: false })
    : published;
  const { data, error } = fallback;
  if (error || !data) return withFixtureCatalog(withDevCatalog([], DEV_PROPERTIES), fixtureListings());
  return withFixtureCatalog(withDevCatalog(data as Property[], DEV_PROPERTIES), fixtureListings());
}

export async function getFeaturedProperties(): Promise<Property[]> {
  const all = await getProperties();
  return all.filter((p) => p.featured);
}

export async function getProperty(slug: string): Promise<Property | null> {
  const supabase = getSupabase();
  if (!supabase) {
    if (isDevCatalogEnabled()) return DEV_PROPERTIES.find((item) => item.slug === slug) ?? null;
    return fixtureListingBySlug(slug);
  }
  const published = await supabase
    .from('properties')
    .select('*')
    .eq('slug', slug)
    .eq('is_demo', false)
    .eq('listing_state', 'published')
    .maybeSingle();
  const resolved = published.error
    ? await supabase.from('properties').select('*').eq('slug', slug).eq('is_demo', false).maybeSingle()
    : published;
  const { data, error } = resolved;
  if (!error && data) return data as Property;
  const live = await getProperties();
  if (live.some((item) => !item.is_demo)) return null;
  if (isDevCatalogEnabled()) return DEV_PROPERTIES.find((item) => item.slug === slug) ?? null;
  return fixtureListingBySlug(slug);
}

/**
 * Bien de démonstration — réservé aux salles de démo privées (token-gated,
 * noindex) construites sur un bien is_demo. Jamais exposé sur les pages publiques.
 */
export async function getDemoProperty(slug: string): Promise<Property | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('properties')
    .select('*')
    .eq('slug', slug)
    .eq('is_demo', true)
    .maybeSingle();
  if (error || !data) return null;
  return data as Property;
}

/* ------------------------------------------------------------------ */
/* Zones de marché — données de référence éditoriales (estimations).   */
/* ------------------------------------------------------------------ */

export async function getNeighborhoods(): Promise<Neighborhood[]> {
  const supabase = getSupabase();
  if (!supabase) return withDevCatalog([], DEV_NEIGHBORHOODS);
  const { data, error } = await supabase.from('neighborhoods').select('*');
  if (error || !data || data.length === 0) return withDevCatalog([], DEV_NEIGHBORHOODS);
  return data as Neighborhood[];
}

export async function getNeighborhood(city: string, slug: string): Promise<Neighborhood | null> {
  const all = await getNeighborhoods();
  return all.find((n) => n.city === city && n.slug === slug) ?? null;
}

export async function getNeighborhoodBySlug(slug: string): Promise<Neighborhood | null> {
  const all = await getNeighborhoods();
  return all.find((n) => n.slug === slug) ?? null;
}

export async function getMarketSnapshots(): Promise<MarketSnapshot[]> {
  const supabase = getSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase.from('market_snapshots').select('*');
  if (error || !data) return [];
  return data as MarketSnapshot[];
}

/* ------------------------------------------------------------------ */
/* Zones de marché — référentiel en base (agrégats anonymisés).        */
/* ------------------------------------------------------------------ */

async function fetchMarketZones(): Promise<MarketZone[]> {
  const supabase = getSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('market_zones')
    .select('*')
    .eq('is_active', true)
    .order('country', { ascending: true })
    .order('city', { ascending: true });
  if (error || !data) return [];
  return data as MarketZone[];
}

const loadMarketZones = cachePublicData('market-zones', fetchMarketZones);

export async function getMarketZones(): Promise<MarketZone[]> {
  if (!isSupabaseConfigured()) return [];
  return loadMarketZones();
}

export async function getMarketZoneBySlug(slug: string): Promise<MarketZone | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('market_zones')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle();
  if (error || !data) return null;
  return data as MarketZone;
}

export async function getMarketZonesByCity(city: string): Promise<MarketZone[]> {
  const supabase = getSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('market_zones')
    .select('*')
    .eq('city', city)
    .eq('is_active', true)
    .order('median_price_per_sqm', { ascending: false });
  if (error || !data) return [];
  return data as MarketZone[];
}

/* ------------------------------------------------------------------ */
/* Agences — annuaire public : lignes réelles vérifiées uniquement.   */
/* ------------------------------------------------------------------ */

const PUBLIC_AGENCY_COLUMNS =
  'id, name, slug, city, country, license_number, plan_tier, max_seats, verified, created_at';

export async function getAgencies(): Promise<PublicAgency[]> {
  const supabase = getSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('agencies')
    .select(PUBLIC_AGENCY_COLUMNS)
    .eq('is_demo', false)
    .eq('verified', true)
    .order('name', { ascending: true });
  if (error || !data) return [];
  return data as PublicAgency[];
}

export async function getAgencyBySlug(slug: string): Promise<PublicAgency | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('agencies')
    .select(PUBLIC_AGENCY_COLUMNS)
    .eq('slug', slug)
    .eq('is_demo', false)
    .eq('verified', true)
    .maybeSingle();
  if (error || !data) return null;
  return data as PublicAgency;
}

/* ------------------------------------------------------------------ */
/* Programmes promoteurs — hub public : lignes réelles uniquement.    */
/* ------------------------------------------------------------------ */

export async function getDeveloperProjects(): Promise<DeveloperProject[]> {
  const supabase = getSupabase();
  if (!supabase) return withFixtureCatalog(withDevCatalog([], DEV_PROGRAMMES), fixtureProjects());
  const published = await supabase
    .from('developer_projects')
    .select('*')
    .eq('is_demo', false)
    .eq('publication_state', 'published')
    .order('created_at', { ascending: false });
  const fallback = published.error
    ? await supabase.from('developer_projects').select('*').eq('is_demo', false).order('created_at', { ascending: false })
    : published;
  const { data, error } = fallback;
  if (error || !data) return withFixtureCatalog(withDevCatalog([], DEV_PROGRAMMES), fixtureProjects());
  return withFixtureCatalog(withDevCatalog(data as DeveloperProject[], DEV_PROGRAMMES), fixtureProjects());
}

export async function getDeveloperProjectBySlug(slug: string): Promise<DeveloperProject | null> {
  const supabase = getSupabase();
  if (!supabase) {
    if (isDevCatalogEnabled()) return DEV_PROGRAMMES.find((item) => item.slug === slug) ?? null;
    return fixtureProjectBySlug(slug);
  }
  const published = await supabase
    .from('developer_projects')
    .select('*')
    .eq('slug', slug)
    .eq('is_demo', false)
    .eq('publication_state', 'published')
    .maybeSingle();
  const resolved = published.error
    ? await supabase.from('developer_projects').select('*').eq('slug', slug).eq('is_demo', false).maybeSingle()
    : published;
  const { data, error } = resolved;
  if (!error && data) return data as DeveloperProject;
  const live = await getDeveloperProjects();
  if (live.some((item) => !item.is_demo)) return null;
  if (isDevCatalogEnabled()) return DEV_PROGRAMMES.find((item) => item.slug === slug) ?? null;
  return fixtureProjectBySlug(slug);
}

export { isDevCatalogEnabled };

/* ------------------------------------------------------------------ */
/* Admin / opérateur — données réelles uniquement.                    */
/* ------------------------------------------------------------------ */

/** Admin-only: service role so RLS cannot hide real leads from authenticated operators. */
export async function getAdminLeads(): Promise<{ leads: Lead[]; sample: boolean }> {
  const admin = getSupabaseAdmin();
  if (!admin) return { leads: [], sample: false };
  const { data, error } = await admin.from('leads').select('*').order('lead_score', { ascending: false });
  if (error || !data) return { leads: [], sample: false };
  return { leads: data as Lead[], sample: false };
}

export async function getAdminConversations(): Promise<{ conversations: AiConversation[]; sample: boolean }> {
  const admin = getSupabaseAdmin();
  if (!admin) return { conversations: [], sample: false };
  const { data, error } = await admin
    .from('ai_conversations')
    .select('*')
    .order('created_at', { ascending: false });
  if (error || !data) return { conversations: [], sample: false };
  return { conversations: data as AiConversation[], sample: false };
}

/* ------------------------------------------------------------------ */
/* Salles de démo Trojan — artefacts de vente intentionnels.          */
/* Contenu assumé « démo », token-gated, noindex, jamais               */
/* mélangé au catalogue public.                                        */
/* ------------------------------------------------------------------ */

export async function getPreviewDemo(slug: string): Promise<TrojanDemo | null> {
  const admin = getSupabaseAdmin();
  if (!admin) return null;
  const { data, error } = await admin.from('trojan_demos').select('*').eq('slug', slug).maybeSingle();
  if (error || !data) return null;
  return data as TrojanDemo;
}

export async function getPreviewDemos(): Promise<TrojanDemo[]> {
  const admin = getSupabaseAdmin();
  if (!admin) return [];
  const { data, error } = await admin.from('trojan_demos').select('*');
  if (error || !data) return [];
  return data as TrojanDemo[];
}


export type ZoneMedianCountry = 'MA' | 'AE';
export type ZoneMedianCurrency = 'MAD' | 'AED';
export type ZoneMedianAssetClass = 'apartment' | 'villa' | 'mixed' | 'land';
export type ZoneMedianConfidence = 'high' | 'medium' | 'low';
export type ZoneMedianEmirate = 'dubai' | 'abu-dhabi' | 'ras-al-khaimah' | 'sharjah';

export interface LocalizedZoneText {
  fr: string;
  en: string;
  ar: string;
}

export interface ZoneMedian {
  slug: string;
  city: string;
  cityLabel: LocalizedZoneText;
  country: ZoneMedianCountry;
  emirate: ZoneMedianEmirate | null;
  emirateLabel: LocalizedZoneText | null;
  name: LocalizedZoneText;
  currency: ZoneMedianCurrency;
  assetClass: ZoneMedianAssetClass;
  medianPricePerSqm: number;
  p25PricePerSqm: number;
  p75PricePerSqm: number;
  grossYieldPct: number;
  sampleCount: number;
  confidence: ZoneMedianConfidence;
  yoyDeltaPct: number;
  transferFeeRate: number | null;
  lat: number;
  lng: number;
  nearbySlugs: string[];
  description: LocalizedZoneText;
  source: string | null;
  updatedAt?: string | null;
  observationStart?: string | null;
  observationEnd?: string | null;
  bandMethod?: string | null;
}

const ZONE_ASSET_CLASSES: ZoneMedianAssetClass[] = ['apartment', 'villa', 'mixed', 'land'];
const ZONE_CONFIDENCES: ZoneMedianConfidence[] = ['high', 'medium', 'low'];

export function toZoneMedian(z: MarketZone): ZoneMedian {
  const median = z.median_price_per_sqm;
  const country: ZoneMedianCountry = z.country === 'AE' ? 'AE' : 'MA';
  const currency: ZoneMedianCurrency = z.currency === 'AED' ? 'AED' : 'MAD';
  const assetClass = ZONE_ASSET_CLASSES.includes(z.asset_class as ZoneMedianAssetClass)
    ? (z.asset_class as ZoneMedianAssetClass)
    : 'mixed';
  const confidence = ZONE_CONFIDENCES.includes(z.confidence as ZoneMedianConfidence)
    ? (z.confidence as ZoneMedianConfidence)
    : 'medium';
  const emirateLabel =
    z.emirate_label_fr && z.emirate_label_en && z.emirate_label_ar
      ? { fr: z.emirate_label_fr, en: z.emirate_label_en, ar: z.emirate_label_ar }
      : null;
  return {
    slug: z.slug,
    city: z.city,
    cityLabel: {
      fr: z.city_label_fr ?? z.city,
      en: z.city_label_en ?? z.city,
      ar: z.city_label_ar ?? z.city
    },
    country,
    emirate: (z.emirate as ZoneMedianEmirate | null) ?? null,
    emirateLabel,
    name: { fr: z.name_fr, en: z.name_en, ar: z.name_ar },
    currency,
    assetClass,
    medianPricePerSqm: median,
    p25PricePerSqm: z.p25_price_per_sqm ?? median,
    p75PricePerSqm: z.p75_price_per_sqm ?? median,
    grossYieldPct: z.gross_yield_pct ?? 0,
    sampleCount: z.sample_count ?? 0,
    confidence,
    yoyDeltaPct: z.yoy_delta_pct ?? 0,
    transferFeeRate: z.transfer_fee_rate,
    lat: z.lat,
    lng: z.lng,
    nearbySlugs: z.nearby_slugs ?? [],
    description: {
      fr: z.description_fr ?? '',
      en: z.description_en ?? '',
      ar: z.description_ar ?? ''
    },
    source: z.source,
    updatedAt: z.updated_at,
    observationStart: z.observation_start ?? null,
    observationEnd: z.observation_end ?? null,
    bandMethod: z.band_method ?? null
  };
}

export { zoneCityNameOf, zoneNameOf, zonePathOf } from '@/lib/market/zone-label';

export function nearbyZonesOf(zone: MarketZone, all: MarketZone[]): MarketZone[] {
  const nearby = (zone.nearby_slugs ?? [])
    .map((slug) => all.find((z) => z.slug === slug && z.city === zone.city) ?? all.find((z) => z.slug === slug))
    .filter((z): z is MarketZone => Boolean(z));
  if (nearby.length > 0) return nearby;
  return all.filter((z) => z.city === zone.city && z.slug !== zone.slug).slice(0, 4);
}
