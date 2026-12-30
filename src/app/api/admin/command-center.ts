import { agencies as showcaseAgencies } from '@/data/agencies';
import { getSupabaseAdmin } from '@/lib/data';
import { demoLeads } from '@/lib/data/seed/leads';
import { properties as seedProperties } from '@/lib/data/seed/properties';
import type {
  CommandAgency,
  CommandLead,
  CommandProperty,
  CommandSnapshot
} from '@/components/admin/command-center-model';

const DEMO_PIPELINE_LEADS: CommandLead[] = [
  {
    id: 'demo-seller-1',
    created_at: '2026-12-28T10:14:00Z',
    name: 'Amine Berrada',
    phone: '+212 6 70 11 22 33',
    email: 'amine.berrada@example.com',
    budget: 7200000,
    currency: 'MAD',
    profile: 'resident',
    interest: 'Vente express · villa · casablanca · Bouskoura Golf · 340m2 · 5p',
    interest_property: null,
    source: 'seller_express',
    lead_score: 81,
    status: 'new',
    notes: 'Mandat vendeur /vendre-express — souhaite 3 propositions d’agences.'
  },
  {
    id: 'demo-upgrade-1',
    created_at: '2026-12-28T18:02:00Z',
    name: 'Maison Anfa Privée',
    phone: '+212 6 61 44 55 66',
    email: 'partners@maison-anfa.example',
    budget: null,
    currency: 'MAD',
    profile: 'investor',
    interest: 'Upgrade Agence Pro annuel — /tarifs',
    interest_property: null,
    source: 'billing_upgrade',
    lead_score: 74,
    status: 'contacted',
    notes: 'Intention d’upgrade depuis /tarifs.'
  },
  {
    id: 'demo-offplan-1',
    created_at: '2026-12-27T15:40:00Z',
    name: 'Leila Haddad',
    phone: '+971 50 123 4567',
    email: 'leila.haddad@example.com',
    budget: 4200000,
    currency: 'AED',
    profile: 'gulf',
    interest: 'offplan_brochure · Creek Harbour payment plan',
    interest_property: null,
    source: 'offplan_brochure',
    lead_score: 69,
    status: 'new',
    notes: 'Brochure off-plan demandée.'
  }
];

const DEMO_PENDING_AGENCIES: CommandAgency[] = [
  {
    id: 'demo-agency-pending-1',
    name: 'Riad Atlas Partners',
    slug: 'riad-atlas-partners',
    city: 'Marrakech',
    country: 'MA',
    license_number: null,
    plan_tier: 'starter',
    max_seats: 3,
    verified: false,
    owner_id: 'demo-owner-riad',
    created_at: '2026-12-26T09:00:00.000Z'
  },
  {
    id: 'demo-agency-pending-2',
    name: 'Gulf Crest Realty',
    slug: 'gulf-crest-realty',
    city: 'Dubai',
    country: 'AE',
    license_number: null,
    plan_tier: 'pro',
    max_seats: 5,
    verified: false,
    owner_id: 'demo-owner-gulf',
    created_at: '2026-12-27T11:30:00.000Z'
  }
];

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
    notes: (row.notes as string | null) ?? null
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

function demoLeadsForAdmin(): CommandLead[] {
  const seeded = demoLeads.map((lead) => asLead(lead as unknown as Record<string, unknown>));
  return [...DEMO_PIPELINE_LEADS, ...seeded];
}

function demoPropertiesForAdmin(): CommandProperty[] {
  return seedProperties.map((property) => asProperty(property as unknown as Record<string, unknown>));
}

function demoAgenciesForAdmin(): CommandAgency[] {
  const showcase = showcaseAgencies.map((agency, index) => ({
    id: `showcase-${agency.slug}`,
    name: agency.name.fr,
    slug: agency.slug,
    city: agency.city,
    country: agency.market,
    license_number: null,
    plan_tier: agency.tier,
    max_seats: agency.tier === 'enterprise' ? 12 : agency.tier === 'pro' ? 6 : 3,
    verified: agency.badges.includes('verified'),
    owner_id: `showcase-owner-${index + 1}`,
    created_at: '2026-12-01T09:00:00.000Z'
  }));
  return [...DEMO_PENDING_AGENCIES, ...showcase];
}

let demoLeadState: CommandLead[] | null = null;
let demoPropertyState: CommandProperty[] | null = null;
let demoAgencyState: CommandAgency[] | null = null;

function demoLeadsState(): CommandLead[] {
  if (!demoLeadState) demoLeadState = demoLeadsForAdmin();
  return demoLeadState;
}

function demoPropertiesState(): CommandProperty[] {
  if (!demoPropertyState) demoPropertyState = demoPropertiesForAdmin();
  return demoPropertyState;
}

function demoAgenciesState(): CommandAgency[] {
  if (!demoAgencyState) demoAgencyState = demoAgenciesForAdmin();
  return demoAgencyState;
}

export function updateDemoLeadStatus(id: string, status: string): boolean {
  const leads = demoLeadsState();
  const index = leads.findIndex((lead) => lead.id === id);
  if (index < 0) return false;
  leads[index] = { ...leads[index], status };
  return true;
}

export function insertDemoProperty(property: CommandProperty): void {
  demoPropertiesState().unshift(property);
}

export function updateDemoAgency(id: string, patch: { verified?: boolean; max_seats?: number }): boolean {
  const agencies = demoAgenciesState();
  const index = agencies.findIndex((agency) => agency.id === id);
  if (index < 0) return false;
  agencies[index] = { ...agencies[index], ...patch };
  return true;
}

export async function loadAdminLeads(): Promise<{ leads: CommandLead[]; sample: boolean }> {
  const admin = getSupabaseAdmin();
  if (admin) {
    const { data, error } = await admin.from('leads').select('*').order('created_at', { ascending: false });
    if (!error && data) return { leads: data.map((row) => asLead(row as Record<string, unknown>)), sample: false };
  }
  return { leads: demoLeadsState().map((lead) => ({ ...lead })), sample: true };
}

export async function loadAdminProperties(): Promise<{ properties: CommandProperty[]; sample: boolean }> {
  const admin = getSupabaseAdmin();
  if (admin) {
    const { data, error } = await admin.from('properties').select('*').order('created_at', { ascending: false });
    if (!error && data) {
      return { properties: data.map((row) => asProperty(row as Record<string, unknown>)), sample: false };
    }
  }
  return { properties: demoPropertiesState().map((property) => ({ ...property })), sample: true };
}

export async function loadAdminAgencies(): Promise<{ agencies: CommandAgency[]; sample: boolean }> {
  const admin = getSupabaseAdmin();
  if (admin) {
    const { data, error } = await admin.from('agencies').select('*').order('created_at', { ascending: false });
    if (!error && data) {
      return { agencies: data.map((row) => asAgency(row as Record<string, unknown>)), sample: false };
    }
  }
  return { agencies: demoAgenciesState().map((agency) => ({ ...agency })), sample: true };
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
