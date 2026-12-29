import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { developers } from './seed/developers';
import { neighborhoods } from './seed/neighborhoods';
import { properties } from './seed/properties';
import { marketSnapshots } from './seed/market';
import { demoConversations, demoLeads } from './seed/leads';
import { trojanDemos } from './seed/previews';
import type { AiConversation, Lead, MarketSnapshot, Neighborhood, Property, TrojanDemo } from '../types';

/**
 * Couche d'accès aux données.
 * - Supabase (PostgreSQL) si NEXT_PUBLIC_SUPABASE_URL + ANON/KEY sont configurés.
 * - Sinon : jeu de données de démonstration local (remplaçable), strictement identique au schéma SQL.
 */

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

/** Client serveur avec la clé service (seed, pages preview protégées). */
export function getSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

export async function getProperties(): Promise<Property[]> {
  const supabase = getSupabase();
  if (supabase) {
    const { data, error } = await supabase.from('properties').select('*').order('featured', { ascending: false });
    if (!error && data && data.length > 0) return data as Property[];
  }
  return properties;
}

export async function getFeaturedProperties(): Promise<Property[]> {
  const all = await getProperties();
  return all.filter((p) => p.featured);
}

export async function getProperty(slug: string): Promise<Property | null> {
  const supabase = getSupabase();
  if (supabase) {
    const { data, error } = await supabase.from('properties').select('*').eq('slug', slug).maybeSingle();
    if (!error && data) return data as Property;
  }
  return properties.find((p) => p.slug === slug) ?? null;
}

export async function getNeighborhoods(): Promise<Neighborhood[]> {
  const supabase = getSupabase();
  if (supabase) {
    const { data, error } = await supabase.from('neighborhoods').select('*');
    if (!error && data && data.length > 0) return data as Neighborhood[];
  }
  return neighborhoods;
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
  if (supabase) {
    const { data, error } = await supabase.from('market_snapshots').select('*');
    if (!error && data && data.length > 0) return data as MarketSnapshot[];
  }
  return marketSnapshots;
}

export async function getLeads(): Promise<Lead[]> {
  const supabase = getSupabase();
  if (supabase) {
    const { data, error } = await supabase.from('leads').select('*').order('lead_score', { ascending: false });
    if (!error && data) return data as Lead[];
  }
  return demoLeads;
}

export async function getConversations(): Promise<AiConversation[]> {
  const supabase = getSupabase();
  if (supabase) {
    const { data, error } = await supabase.from('ai_conversations').select('*').order('created_at', { ascending: false });
    if (!error && data && data.length > 0) return data as AiConversation[];
  }
  return demoConversations;
}

/** Pages « Cheval de Troie » — lues avec la clé service si disponible, sinon seed local. */
export async function getPreviewDemo(slug: string): Promise<TrojanDemo | null> {
  const admin = getSupabaseAdmin();
  if (admin) {
    const { data, error } = await admin.from('trojan_demos').select('*').eq('slug', slug).maybeSingle();
    if (!error && data) return data as TrojanDemo;
  }
  return trojanDemos.find((d) => d.slug === slug) ?? null;
}

export async function getPreviewDemos(): Promise<TrojanDemo[]> {
  const admin = getSupabaseAdmin();
  if (admin) {
    const { data, error } = await admin.from('trojan_demos').select('*');
    if (!error && data && data.length > 0) return data as TrojanDemo[];
  }
  return trojanDemos;
}

export { developers, neighborhoods, properties, marketSnapshots, demoLeads, demoConversations, trojanDemos };
