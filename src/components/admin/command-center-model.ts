export const PIPELINE_STATUSES = ['new', 'contacted', 'qualified', 'visit', 'offer', 'won', 'lost', 'closed'] as const;
export type PipelineStatus = (typeof PIPELINE_STATUSES)[number];

export const SOURCE_FILTERS = [
  'all',
  'billing_upgrade',
  'seller_express',
  'ai_advisor',
  'offplan_brochure'
] as const;
export type SourceFilter = (typeof SOURCE_FILTERS)[number];

export const PUBLISH_CITIES = [
  {
    id: 'bouskoura',
    label: 'Bouskoura',
    city: 'casablanca',
    neighborhood: 'Bouskoura Golf',
    neighborhoodSlug: 'bouskoura-golf',
    currency: 'MAD' as const,
    lat: 33.449,
    lng: -7.648
  },
  {
    id: 'anfa',
    label: 'Anfa',
    city: 'casablanca',
    neighborhood: 'Casa Anfa',
    neighborhoodSlug: 'anfa-prestige',
    currency: 'MAD' as const,
    lat: 33.585,
    lng: -7.638
  },
  {
    id: 'marrakech',
    label: 'Marrakech',
    city: 'marrakech',
    neighborhood: 'Palmeraie',
    neighborhoodSlug: 'palmeraie',
    currency: 'MAD' as const,
    lat: 31.63,
    lng: -8.008
  },
  {
    id: 'dubai',
    label: 'Dubai',
    city: 'dubai',
    neighborhood: 'Dubai Marina',
    neighborhoodSlug: 'dubai-marina',
    currency: 'AED' as const,
    lat: 25.08,
    lng: 55.14
  },
  {
    id: 'abu-dhabi',
    label: 'Abu Dhabi',
    city: 'abu-dhabi',
    neighborhood: 'Saadiyat Island',
    neighborhoodSlug: null,
    currency: 'AED' as const,
    lat: 24.454,
    lng: 54.377
  },
  {
    id: 'rak',
    label: 'RAK',
    city: 'ras-al-khaimah',
    neighborhood: 'Al Marjan Island',
    neighborhoodSlug: null,
    currency: 'AED' as const,
    lat: 25.789,
    lng: 55.943
  }
] as const;

export type PublishCityId = (typeof PUBLISH_CITIES)[number]['id'];

export interface CommandLead {
  id: string;
  created_at: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  budget: number | null;
  currency: string | null;
  profile: string | null;
  interest: string | null;
  interest_property: string | null;
  source: string;
  lead_score: number;
  status: string;
  notes: string | null;
  assigned_agency_id?: string | null;
  assigned_user_id?: string | null;
}

export interface CommandProperty {
  id: string;
  slug: string;
  title_fr: string;
  city: string;
  neighborhood_slug: string | null;
  base_price: number;
  currency: string;
  surface_min: number;
  bedrooms_min: number | null;
  is_demo: boolean;
  featured: boolean;
}

export interface CommandAgency {
  id: string;
  name: string;
  slug: string;
  city: string;
  country: string;
  license_number: string | null;
  plan_tier: string;
  max_seats: number;
  verified: boolean;
  owner_id: string;
  created_at: string;
}

export interface CommandSnapshot {
  leads: CommandLead[];
  properties: CommandProperty[];
  agencies: CommandAgency[];
  sample: boolean;
  generated_at: string;
}

export interface CommandKpis {
  totalLeads: number;
  sellerMandates: number;
  agencyUpgradeIntents: number;
  liveProperties: number;
  agenciesPendingVerification: number;
}

const SOURCE_ALIASES: Record<Exclude<SourceFilter, 'all'>, string[]> = {
  billing_upgrade: ['billing_upgrade', 'tarifs', 'upgrade'],
  seller_express: ['seller_express', 'vendre-express', 'vendre_express', 'vente express'],
  ai_advisor: ['ai_advisor', 'concierge', 'advisor'],
  offplan_brochure: ['offplan_brochure', 'brochure', 'off-plan', 'offplan']
};

export function leadHaystack(lead: CommandLead): string {
  return `${lead.source} ${lead.interest ?? ''} ${lead.notes ?? ''} ${lead.interest_property ?? ''}`.toLowerCase();
}

export function matchesSourceFilter(lead: CommandLead, filter: SourceFilter): boolean {
  if (filter === 'all') return true;
  const hay = leadHaystack(lead);
  if (lead.source === filter) return true;
  return SOURCE_ALIASES[filter].some((alias) => hay.includes(alias));
}

export function isSellerMandate(lead: CommandLead): boolean {
  return matchesSourceFilter(lead, 'seller_express');
}

export function isAgencyUpgradeIntent(lead: CommandLead): boolean {
  return matchesSourceFilter(lead, 'billing_upgrade');
}

export function computeKpis(snapshot: Pick<CommandSnapshot, 'leads' | 'properties' | 'agencies'>): CommandKpis {
  return {
    totalLeads: snapshot.leads.length,
    sellerMandates: snapshot.leads.filter(isSellerMandate).length,
    agencyUpgradeIntents: snapshot.leads.filter(isAgencyUpgradeIntent).length,
    liveProperties: snapshot.properties.filter((property) => property.is_demo === false).length,
    agenciesPendingVerification: snapshot.agencies.filter((agency) => !agency.verified).length
  };
}

export function digitsOnly(phone: string | null | undefined): string {
  return (phone ?? '').replace(/\D/g, '');
}

export function whatsappHref(phone: string | null | undefined, name?: string | null): string | null {
  const digits = digitsOnly(phone);
  if (digits.length < 8) return null;
  const text = name ? `Bonjour ${name}, ici Tivela Immobilier.` : 'Bonjour, ici Tivela Immobilier.';
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

function csvCell(value: string | number | null | undefined): string {
  return `"${String(value ?? '').replace(/"/g, '""')}"`;
}

function splitName(name: string | null): { fn: string; ln: string } {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  return { fn: parts[0] ?? '', ln: parts.slice(1).join(' ') };
}

function countryFromLead(lead: CommandLead): string {
  const digits = digitsOnly(lead.phone);
  if (digits.startsWith('212')) return 'MA';
  if (digits.startsWith('971')) return 'AE';
  if (digits.startsWith('33')) return 'FR';
  if (lead.currency === 'AED') return 'AE';
  if (lead.currency === 'MAD') return 'MA';
  return '';
}

/** Meta Custom Audience CSV: email, phone, fn, ln, country. */
export function buildMetaAudienceCsv(leads: CommandLead[]): string {
  const header = 'email,phone,fn,ln,country';
  const rows = leads.map((lead) => {
    const { fn, ln } = splitName(lead.name);
    return [lead.email ?? '', digitsOnly(lead.phone), fn, ln, countryFromLead(lead)].map(csvCell).join(',');
  });
  return `\ufeff${[header, ...rows].join('\n')}`;
}

export function downloadCsv(filename: string, csv: string) {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function formatWhen(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });
}

export function pipelineStatusLabel(status: string): string {
  switch (status) {
    case 'new':
      return 'New';
    case 'contacted':
      return 'Contacted';
    case 'qualified':
      return 'Qualified';
    case 'closed':
      return 'Closed';
    case 'visit':
      return 'Visit';
    case 'offer':
      return 'Offer';
    case 'won':
      return 'Won';
    case 'lost':
      return 'Lost';
    default:
      return status;
  }
}
