import { getSupabaseAdmin } from '@/lib/data';
import type {
  CommandAgency,
  CommandLead,
  CommandProperty,
  CommandSnapshot
} from '@/components/admin/command-center-model';

/**
 * Centre de commande admin — ZÉRO donnée fabriquée.
 * Chaque liste ne contient que des lignes réelles :
 * - leads : table `leads` telle quelle (aucun lead d'exemple) ;
 * - properties : table `properties`, is_demo = false exclue ;
 * - agencies : table `agencies`, is_demo = false exclue.
 * Supabase non configuré → listes vides + sample = true (état honnête côté UI),
 * jamais de repli sur un catalogue local.
 */

function asLead(row: Record<string, unknown>): CommandLead {
  return {
    id: String(row.id ?? ''),
    created_at: String(row.created_at ?? ''),
    name: (row.name as string | null) ?? null,
    phone: (row.phone as string | null) ?? null,
    email: (row.email as string | null) ?? null,
    budget: row.budget == null ? null : Number(row.budget),
    currency: (row.currency as string | null) ?? null,
    profile: (row.profile as string | null) ?? null,
    interest: (row.interest as string | null) ?? null,
    interest_property: (row.interest_property as string | null) ?? null,
    source: String(row.source ?? 'web'),
    lead_score: Number(row.lead_score ?? 0),
    status: String(row.status ?? 'new'),
    notes: (row.notes as string | null) ?? null,
    assigned_agency_id: (row.assigned_agency_id as string | null) ?? null,
    assigned_user_id: (row.assigned_user_id as string | null) ?? null
  };
}

function asProperty(row: Record<string, unknown>): CommandProperty {
  return {
    id: String(row.id ?? ''),
    slug: String(row.slug ?? ''),
    title_fr: String(row.title_fr ?? row.title ?? 'Sans titre'),
    city: String(row.city ?? ''),
    neighborhood_slug: (row.neighborhood_slug as string | null) ?? null,
    base_price: Number(row.base_price ?? 0),
    currency: String(row.currency ?? 'MAD'),
    surface_min: Number(row.surface_min ?? 0),
    bedrooms_min: row.bedrooms_min == null ? null : Number(row.bedrooms_min),
    is_demo: Boolean(row.is_demo),
    featured: Boolean(row.featured)
  };
}

function asAgency(row: Record<string, unknown>): CommandAgency {
  return {
    id: String(row.id ?? ''),
    name: String(row.name ?? ''),
    slug: String(row.slug ?? ''),
    city: String(row.city ?? ''),
    country: String(row.country ?? 'MA'),
    license_number: (row.license_number as string | null) ?? null,
    plan_tier: String(row.plan_tier ?? 'starter'),
    max_seats: Number(row.max_seats ?? 3),
    verified: Boolean(row.verified),
    owner_id: String(row.owner_id ?? ''),
    created_at: String(row.created_at ?? '')
  };
}

export async function loadAdminLeads(): Promise<{ leads: CommandLead[]; sample: boolean }> {
  const admin = getSupabaseAdmin();
  if (!admin) return { leads: [], sample: true };
  const { data, error } = await admin.from('leads').select('*').order('created_at', { ascending: false });
  if (error || !data) return { leads: [], sample: false };
  return { leads: data.map((row) => asLead(row as Record<string, unknown>)), sample: false };
}

export async function loadAdminProperties(): Promise<{ properties: CommandProperty[]; sample: boolean }> {
  const admin = getSupabaseAdmin();
  if (!admin) return { properties: [], sample: true };
  const { data, error } = await admin
    .from('properties')
    .select('*')
    .eq('is_demo', false)
    .order('created_at', { ascending: false });
  if (error || !data) return { properties: [], sample: false };
  return { properties: data.map((row) => asProperty(row as Record<string, unknown>)), sample: false };
}

export async function loadAdminAgencies(): Promise<{ agencies: CommandAgency[]; sample: boolean }> {
  const admin = getSupabaseAdmin();
  if (!admin) return { agencies: [], sample: true };
  const { data, error } = await admin
    .from('agencies')
    .select('*')
    .eq('is_demo', false)
    .order('created_at', { ascending: false });
  if (error || !data) return { agencies: [], sample: false };
  return { agencies: data.map((row) => asAgency(row as Record<string, unknown>)), sample: false };
}

export async function loadCommandCenterSnapshot(): Promise<CommandSnapshot> {
  const [leads, properties, agencies] = await Promise.all([
    loadAdminLeads(),
    loadAdminProperties(),
    loadAdminAgencies()
  ]);
  return {
    leads: leads.leads,
    properties: properties.properties,
    agencies: agencies.agencies,
    sample: leads.sample || properties.sample || agencies.sample,
    generated_at: new Date().toISOString()
  };
}

export function slugify(input: string): string {
  const slug = input
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return slug || 'bien';
}
