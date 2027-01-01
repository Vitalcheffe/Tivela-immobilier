export type ImmersiveLocale = 'fr' | 'en' | 'ar';
export type LotStatus = 'disponible' | 'optionne' | 'reserve' | 'vendu';
export type PlanKind = 'masterplan' | 'floor';
export type MediaKind = 'gallery' | 'drone_mp4' | 'drone_hls' | 'photo360' | 'tour_iframe' | 'poster';
export type DocumentKind = 'brochure' | 'plans' | 'contract' | 'permit' | 'other';
export type ReservationStatus = 'requested' | 'option_48h' | 'confirmed' | 'expired' | 'cancelled' | 'rejected';

export interface PlanPoint {
  x: number;
  y: number;
}

export interface ProgrammeLot {
  id: string;
  project_id: string;
  code: string;
  status: LotStatus;
  surface: number | null;
  price: number | null;
  currency: string | null;
  bedrooms: number | null;
  orientation: string | null;
  floor_label: string | null;
  plan_image_url: string | null;
  typology: string | null;
  stack?: string | null;
  view_label?: string | null;
  bathrooms?: number | null;
  unit_type_id?: string | null;
  balcony_orientation?: string | null;
  building_label?: string | null;
}

export interface PlanRoom {
  id: string;
  label_fr: string;
  label_en: string;
  label_ar: string;
  surface: number | null;
  x: number;
  y: number;
}

export interface PlanSheet {
  id: string;
  project_id: string;
  kind: PlanKind;
  floor_label: string | null;
  image_url: string;
  image_width: number | null;
  image_height: number | null;
  label_fr: string;
  label_en: string;
  label_ar: string;
  sort_order: number;
  source: string;
  rooms?: PlanRoom[];
  furniture_url?: string | null;
  north_deg?: number | null;
  pdf_url?: string | null;
}

export interface PlanZone {
  id: string;
  sheet_id: string;
  lot_id: string;
  polygon: PlanPoint[];
}

export interface ProgrammeMediaItem {
  id: string;
  project_id: string;
  kind: MediaKind;
  url: string;
  poster_url: string | null;
  title_fr: string;
  title_en: string;
  title_ar: string;
  sort_order: number;
  room_category?: string | null;
}

export interface ProgressUpdate {
  id: string;
  project_id: string;
  dated_on: string;
  progress_pct: number;
  note_fr: string | null;
  note_en: string | null;
  note_ar: string | null;
  photos: string[];
}

export interface ProgrammeDocumentPublic {
  id: string;
  kind: DocumentKind;
  title_fr: string;
  title_en: string;
  title_ar: string;
  gated: boolean;
}

export interface ImmersiveProject {
  id: string;
  slug: string;
  title: string;
  title_fr: string | null;
  title_en: string | null;
  title_ar: string | null;
  developer_name: string | null;
  city: string;
  zone: string | null;
  country: string;
  currency: string | null;
  cover_src: string | null;
  brand_accent: string | null;
  brand_logo_url: string | null;
  minisite_enabled: boolean;
  minisite_headline_fr: string | null;
  minisite_headline_en: string | null;
  minisite_headline_ar: string | null;
  reservation_deposit: number | null;
  reservation_currency: string | null;
  progress_pct: number | null;
  brochure_path: string | null;
  brochure_url: string | null;
  hero_video_url: string | null;
  hero_video_poster: string | null;
  publication_state: string;
  status: string;
  developer_user_id: string;
}

export interface ImmersivePublicPayload {
  ok: true;
  project: ImmersiveProject;
  lots: ProgrammeLot[];
  sheets: PlanSheet[];
  zones: PlanZone[];
  media: ProgrammeMediaItem[];
  progress: ProgressUpdate[];
  documents: ProgrammeDocumentPublic[];
  paymentsEnabled: boolean;
}

export interface ImmersiveDeskPayload extends ImmersivePublicPayload {
  hotspots?: Array<{
    id: string;
    sheet_id: string;
    kind: 'building' | 'phase' | 'amenity';
    label_fr: string;
    label_en: string;
    label_ar: string;
    polygon: PlanPoint[];
    target_sheet_id: string | null;
    target_floor_label: string | null;
  }>;
  reservations: Array<{
    id: string;
    lot_id: string;
    lot_code: string | null;
    buyer_name: string | null;
    buyer_email: string | null;
    buyer_phone: string | null;
    status: ReservationStatus;
    option_expires_at: string | null;
    payment_status: string;
    created_at: string;
  }>;
}
