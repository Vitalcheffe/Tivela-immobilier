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
 */

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { previewDemoProperties, previewDemos } from '@/data/preview-demos';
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
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('properties')
    .select('*')
    .eq('is_demo', false)
    .order('featured', { ascending: false })
    .order('created_at', { ascending: false });
  if (error || !data) return [];
  return data as Property[];
}

export async function getFeaturedProperties(): Promise<Property[]> {
  const all = await getProperties();
  return all.filter((p) => p.featured);
}

export async function getProperty(slug: string): Promise<Property | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('properties')
    .select('*')
    .eq('slug', slug)
    .eq('is_demo', false)
    .maybeSingle();
  if (error || !data) return null;
  return data as Property;
}

/**
 * Bien de démonstration — réservé aux salles de démo privées (token-gated,
 * noindex) construites sur un bien is_demo. Jamais exposé sur les pages publiques.
 */
export async function getDemoProperty(slug: string): Promise<Property | null> {
  const supabase = getSupabase();
  if (supabase) {
    const { data, error } = await supabase
      .from('properties')
      .select('*')
      .eq('slug', slug)
      .eq('is_demo', true)
      .maybeSingle();
    if (!error && data) return data as Property;
  }
  return previewDemoProperties.find((p) => p.slug === slug) ?? null;
}

/* ------------------------------------------------------------------ */
/* Zones de marché — données de référence éditoriales (estimations).   */
/* ------------------------------------------------------------------ */

export async function getNeighborhoods(): Promise<Neighborhood[]> {
  const supabase = getSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase.from('neighborhoods').select('*');
  if (error || !data || data.length === 0) return [];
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

export async function getMarketZones(): Promise<MarketZone[]> {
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

export async function getAgencies(): Promise<PublicAgency[]> {
  const supabase = getSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('agencies')
    .select('*')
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
    .select('*')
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
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('developer_projects')
    .select('*')
    .eq('is_demo', false)
    .order('created_at', { ascending: false });
  if (error || !data) return [];
  return data as DeveloperProject[];
}

export async function getDeveloperProjectBySlug(slug: string): Promise<DeveloperProject | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('developer_projects')
    .select('*')
    .eq('slug', slug)
    .eq('is_demo', false)
    .maybeSingle();
  if (error || !data) return null;
  return data as DeveloperProject;
}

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
  if (admin) {
    const { data, error } = await admin.from('trojan_demos').select('*').eq('slug', slug).maybeSingle();
    if (!error && data) return data as TrojanDemo;
  }
  return previewDemos.find((d) => d.slug === slug) ?? null;
}

export async function getPreviewDemos(): Promise<TrojanDemo[]> {
  const admin = getSupabaseAdmin();
  if (admin) {
    const { data, error } = await admin.from('trojan_demos').select('*');
    if (!error && data && data.length > 0) return data as TrojanDemo[];
  }
  return previewDemos;
}

export { previewDemos as trojanDemos };
