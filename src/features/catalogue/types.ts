import type { OffPlanProgramme, ProgrammeLocale } from '@/lib/programmes';

export interface CatalogueZone {
  slug: string;
  city: string;
  name: Record<ProgrammeLocale, string>;
  medianPricePerSqm: number;
  grossYieldPct: number;
  source: string | null;
  currency: 'MAD' | 'AED';
}
import type { DeveloperProject, PaymentStep } from '@/lib/types';
import type {
  ImmersivePublicPayload,
  PlanSheet,
  PlanZone,
  ProgrammeLot,
  ProgrammeMediaItem,
  ProgressUpdate,
  ProgrammeDocumentPublic
} from '@/features/offplan-immersive/types';
import type { QuartierPoi } from '@/features/quartiers/poi';

export interface ProgrammeFaqItem {
  q_fr: string;
  q_en: string;
  q_ar: string;
  a_fr: string;
  a_en: string;
  a_ar: string;
}

export interface PlanHotspot {
  id: string;
  sheet_id: string;
  kind: 'building' | 'phase' | 'amenity';
  label_fr: string;
  label_en: string;
  label_ar: string;
  polygon: { x: number; y: number }[];
  target_sheet_id: string | null;
  target_floor_label: string | null;
}

export interface DeveloperPublicProfile {
  slug: string;
  name: string;
  city: string;
  country: 'MA' | 'AE';
  description: Record<ProgrammeLocale, string>;
  logoUrl: string | null;
  website: string | null;
  trackRecord: Array<{ year: string; label: Record<ProgrammeLocale, string> }>;
}

export interface ProgrammeLegal {
  escrowAccount: string | null;
  reraPermit: string | null;
  oqoodRef: string | null;
  titleReference: string | null;
  buildingPermit: string | null;
  handoverDate: string | null;
}

export interface CatalogueProgrammeBundle {
  project: DeveloperProject;
  programme: OffPlanProgramme;
  immersive: ImmersivePublicPayload;
  hotspots: PlanHotspot[];
  faq: ProgrammeFaqItem[];
  legal: ProgrammeLegal;
  zone: CatalogueZone | null;
  pois: QuartierPoi[];
  developer: DeveloperPublicProfile | null;
  similar: OffPlanProgramme[];
  fixture: boolean;
}

export type { PlanSheet, PlanZone, ProgrammeLot, ProgrammeMediaItem, ProgressUpdate, ProgrammeDocumentPublic, PaymentStep };
