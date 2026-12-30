export type CountryCode = 'MA' | 'AE';
export type CurrencyCode = 'MAD' | 'AED' | 'EUR' | 'USD';
export type PropertyCategory = 'off_plan' | 'villa' | 'penthouse' | 'terrain';
export type PropertyStatus = 'off_plan' | 'under_construction' | 'ready' | 'exception';
export type ListingIntent = 'sale' | 'rent' | 'off_plan';
export type LeadProfile = 'resident' | 'mre' | 'gulf' | 'europe' | 'investor';
export type LeadStatus = 'new' | 'qualified' | 'visit' | 'closed';
export type LeadSource = 'web' | 'whatsapp' | 'preview' | 'rdv' | 'concierge' | 'brochure' | 'billing_upgrade' | 'simulator';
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
}

export interface AiConversation {
  id: string;
  created_at: string;
  channel: ChatChannel;
  language: string;
  lead_phone: string | null;
  messages: { role: 'user' | 'assistant'; content: string; at: string }[];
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
