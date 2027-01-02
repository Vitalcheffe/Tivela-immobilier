export type CountryCode = 'MA' | 'AE';
export type CurrencyCode = 'MAD' | 'AED' | 'EUR' | 'USD';
export type PropertyCategory = 'off_plan' | 'villa' | 'penthouse' | 'terrain';
export type PropertyStatus = 'off_plan' | 'under_construction' | 'ready' | 'exception';
export type ListingIntent = 'sale' | 'rent' | 'off_plan';
export type LeadProfile = 'resident' | 'mre' | 'gulf' | 'europe' | 'investor';
export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'visit' | 'offer' | 'won' | 'lost' | 'closed';
export type LeadSource = 'web' | 'whatsapp' | 'preview' | 'rdv' | 'concierge' | 'brochure' | 'billing_upgrade' | 'simulator' | 'estimate' | 'assistant';
export type ChatChannel = 'web' | 'whatsapp';

export interface Developer {
  id: string;
  slug: string;
  name: string;
  city: string;
  country: CountryCode;
  description: string;
  is_demo: boolean;
}

export interface Neighborhood {
  id: string;
  slug: string;
  city: string;
  city_label_fr: string;
  city_label_en: string;
  city_label_ar: string;
  country: CountryCode;
  name_fr: string;
  name_en: string;
  name_ar: string;
  avg_price: number;
  price_unit: 'mad_sqm' | 'aed_sqft';
  avg_yield: number;
  highlights_fr: string[];
  highlights_en: string[];
  highlights_ar: string[];
  description_fr: string;
  description_en: string;
  description_ar: string;
  lat: number;
  lng: number;
}

export interface PaymentStep {
  label_fr: string;
  label_en: string;
  label_ar: string;
  pct: number;
  due?: string | null;
}

export interface GalleryItem {
  kind: 'generated' | 'photo';
  src?: string;
  alt_fr: string;
  alt_en: string;
  alt_ar: string;
}

export interface Property {
  id: string;
  slug: string;
  developer_id: string;
  category: PropertyCategory;
  status: PropertyStatus;
  title_fr: string;
  title_en: string;
  title_ar: string;
  description_fr: string;
  description_en: string;
  description_ar: string;
  city: string;
  neighborhood_slug: string;
  base_price: number;
  currency: CurrencyCode;
  surface_min: number;
  surface_max: number;
  bedrooms_min: number | null;
  bedrooms_max: number | null;
  bathrooms_min?: number | null;
  bathrooms_max?: number | null;
  listing_intent?: ListingIntent;
  delivery: string;
  estimated_yield: number;
  payment_plan: PaymentStep[];
  gallery: GalleryItem[];
  tags_fr: string[];
  tags_en: string[];
  tags_ar: string[];
  lat: number;
  lng: number;
  featured: boolean;
  is_demo: boolean;
}

export interface TrojanDemo {
  id: string;
  slug: string;
  token: string;
  developer_name: string;
  developer_role: string;
  project_name: string;
  accent_color: string;
  property_slug: string;
  headline_fr: string;
  headline_en: string;
  headline_ar: string;
  is_demo: boolean;
}

export interface Lead {
  id: string;
  created_at: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  budget: number | null;
  currency: CurrencyCode | null;
  profile: LeadProfile | null;
  interest: string | null;
  interest_property: string | null;
  source: LeadSource;
  lead_score: number;
  status: LeadStatus;
  notes: string | null;
  assigned_agency_id?: string | null;
  assigned_user_id?: string | null;
  score_band?: 'hot' | 'warm' | 'cold' | null;
  score_reason?: string | null;
  suggested_reply?: string | null;
}

export interface AiConversation {
  id: string;
  created_at: string;
  channel: ChatChannel;
  language: string;
  lead_phone: string | null;
  messages: { role: 'user' | 'assistant'; content: string; at: string }[];
  session_key?: string | null;
  locale?: string | null;
  qualification?: { tools?: string[] } | null;
  summary?: string | null;
  page_path?: string | null;
  updated_at?: string | null;
}

export interface MarketSnapshot {
  id: string;
  city: string;
  country: CountryCode;
  indicator_fr: string;
  indicator_en: string;
  indicator_ar: string;
  value: number;
  unit: string;
  period: string;
  source: string;
}

export type RateTable = Record<CurrencyCode, number>;

/* ------------------------------------------------------------------ */
/* Référentiels publics — façades typées sur les tables Supabase.     */
/* ------------------------------------------------------------------ */

/** Table `agencies` — annuaire public (lignes réelles, vérifiées). */
export interface PublicAgency {
  id: string;
  name: string;
  slug: string;
  city: string;
  country: string;
  license_number: string | null;
  plan_tier: string | null;
  max_seats: number | null;
  verified: boolean;
  owner_id?: string | null;
  created_at: string | null;
}

export interface ProgrammeLocalizedText {
  fr: string;
  en: string;
  ar: string;
}

export interface ProgrammeMilestone {
  id: string;
  label_fr: string;
  label_en: string;
  label_ar: string;
  date: string | null;
  done: boolean;
  progress_pct: number;
}

export interface ProgrammeUnitType {
  id: string;
  name_fr: string;
  name_en: string;
  name_ar: string;
  bedrooms: number | null;
  surface_min: number;
  surface_max: number;
  price_from: number;
  price_to: number | null;
  currency: CurrencyCode;
  available: number | null;
}

export interface ProgrammeFloorPlan {
  id: string;
  src: string;
  label_fr: string;
  label_en: string;
  label_ar: string;
  unit_type_id?: string | null;
}

export interface ProgrammeGalleryItem {
  src: string;
  alt_fr: string;
  alt_en: string;
  alt_ar: string;
}

/** Table `developer_projects` — hub /programmes (lignes réelles). */
export interface DeveloperProject {
  id: string;
  developer_user_id: string | null;
  title: string;
  slug: string;
  city: string;
  zone: string | null;
  country: string;
  units_total: number | null;
  units_available: number | null;
  price_from_mad: number | null;
  price_from_aed: number | null;
  delivery_quarter: string | null;
  status: string | null;
  created_at: string | null;
  is_demo?: boolean;
  developer_name?: string | null;
  developer_slug?: string | null;
  title_fr?: string | null;
  title_en?: string | null;
  title_ar?: string | null;
  description_fr?: string | null;
  description_en?: string | null;
  description_ar?: string | null;
  lat?: number | null;
  lng?: number | null;
  cover_src?: string | null;
  gallery?: ProgrammeGalleryItem[] | null;
  payment_plan?: PaymentStep[] | null;
  milestones?: ProgrammeMilestone[] | null;
  unit_types?: ProgrammeUnitType[] | null;
  floor_plans?: ProgrammeFloorPlan[] | null;
  amenities_fr?: string[] | null;
  amenities_en?: string[] | null;
  amenities_ar?: string[] | null;
  progress_pct?: number | null;
  brochure_url?: string | null;
  hero_video_url?: string | null;
  hero_video_poster?: string | null;
  currency?: CurrencyCode | null;
  brand_accent?: string | null;
  brand_logo_url?: string | null;
  minisite_enabled?: boolean | null;
  faq?: unknown;
  escrow_account?: string | null;
  rera_permit?: string | null;
  oqood_ref?: string | null;
  title_reference?: string | null;
  building_permit?: string | null;
  handover_date?: string | null;
}

/**
 * Table `market_zones` — agrégats de marché anonymisés (médianes/m²,
 * rendements, IPAI). Référentiel sourcé BAM–ANCFCC / DLD, administrable :
 * ces valeurs sont des estimations de marché, jamais des annonces.
 */
export interface MarketZone {
  id: string;
  slug: string;
  city: string;
  city_label_fr: string | null;
  city_label_en: string | null;
  city_label_ar: string | null;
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
  p25_price_per_sqm: number | null;
  p75_price_per_sqm: number | null;
  gross_yield_pct: number | null;
  yoy_delta_pct: number | null;
  sample_count: number | null;
  confidence: string;
  transfer_fee_rate: number | null;
  lat: number;
  lng: number;
  nearby_slugs: string[];
  description_fr: string | null;
  description_en: string | null;
  description_ar: string | null;
  is_active: boolean;
  source: string | null;
  updated_at: string | null;
  observation_start?: string | null;
  observation_end?: string | null;
  source_kind?: string | null;
  band_method?: string | null;
}
