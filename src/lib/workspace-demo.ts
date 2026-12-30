export type WorkspaceRole = 'seller' | 'agent' | 'agency' | 'developer' | 'buyer';
export type DealStage = 'lead' | 'qualify' | 'visit' | 'offer' | 'compromis' | 'closed';
export type DealUrgency = 'low' | 'medium' | 'high';
export type DealCurrency = 'MAD' | 'AED';
export type MarketFilter = 'all' | 'ma' | 'ae';
export type TeamSeatRole = 'owner' | 'manager' | 'agent' | 'assistant';
export type PitchStatus = 'pending' | 'shortlisted' | 'accepted' | 'declined';
export type DocumentId = 'titre' | 'mandat' | 'kyc' | 'compromis';

export interface LocalizedText {
  fr: string;
  en: string;
  ar: string;
}

export interface DealParty {
  name: string;
  initials: string;
  city: string;
  profile: LocalizedText;
  phoneMasked: string;
  phoneFull: string;
}

export interface DealEvent {
  at: string;
  label: LocalizedText;
}

export interface DealDocument {
  id: DocumentId;
  done: boolean;
}

export interface CommissionSplit {
  agent: number;
  tivela: number;
  agency: number;
}

export interface WorkspaceDeal {
  id: string;
  stage: DealStage;
  title: LocalizedText;
  zone: string;
  city: string;
  country: 'MA' | 'AE';
  price: number;
  currency: DealCurrency;
  commissionRate: number;
  matchScore: number;
  urgency: DealUrgency;
  agent: { initials: string; name: string };
  nextAction: string;
  nextActionLabel: LocalizedText;
  buyer: DealParty;
  seller: DealParty;
  timeline: DealEvent[];
  documents: DealDocument[];
  split: CommissionSplit;
  mandateAccepted: boolean;
  listingId?: string;
}

export interface WorkspacePitch {
  id: string;
  listingId: string;
  firm: string;
  initials: string;
  kind: 'agent' | 'agency';
  commissionPct: number;
  exclusivityMonths: number;
  marketing: LocalizedText;
  trackRecord: LocalizedText;
  dealsClosed: number;
  verified: boolean;
}

export interface SellerListing {
  id: string;
  title: LocalizedText;
  zone: string;
  city: string;
  country: 'MA' | 'AE';
  price: number;
  currency: DealCurrency;
  surface: number;
  bedrooms: number;
  mandateStatus: LocalizedText;
}

export interface TeamMember {
  id: string;
  name: string;
  initials: string;
  email: string;
  role: TeamSeatRole;
  market: 'MA' | 'AE' | 'both';
  active: boolean;
}

export interface DeveloperProject {
  id: string;
  name: LocalizedText;
  developer: string;
  zone: string;
  city: string;
  country: 'MA' | 'AE';
  unitsTotal: number;
  unitsSold: number;
  priceFrom: number;
  currency: DealCurrency;
  delivery: LocalizedText;
}

export const PIPELINE_STAGES: { id: DealStage; label: LocalizedText; tone: string }[] = [
  { id: 'lead', label: { fr: 'Nouveau Lead', en: 'New lead', ar: 'عميل جديد' }, tone: '#64748B' },
  { id: 'qualify', label: { fr: 'Qualification', en: 'Qualification', ar: 'تأهيل' }, tone: '#0F766E' },
  { id: 'visit', label: { fr: 'Visite Programmée', en: 'Viewing booked', ar: 'زيارة مبرمجة' }, tone: '#B45309' },
  { id: 'offer', label: { fr: 'Offre Soumise', en: 'Offer submitted', ar: 'عرض مقدّم' }, tone: '#1D4ED8' },
  { id: 'compromis', label: { fr: 'Compromis / DLD', en: 'Compromis / DLD', ar: 'وعد بالبيع / دائرة الأراضي' }, tone: '#7C3AED' },
  { id: 'closed', label: { fr: 'Closé', en: 'Closed', ar: 'مغلق' }, tone: '#047857' }
];

export const DOCUMENT_LABELS: Record<DocumentId, LocalizedText> = {
  titre: { fr: 'Titre Foncier', en: 'Land title', ar: 'الرسم العقاري' },
  mandat: { fr: 'Mandat', en: 'Mandate', ar: 'الوكالة' },
  kyc: { fr: 'KYC', en: 'KYC', ar: 'اعرف عميلك' },
  compromis: { fr: 'Compromis / DLD Form F', en: 'Compromis / DLD Form F', ar: 'وعد بالبيع / نموذج F' }
};

export const ROLE_LABELS: Record<Exclude<WorkspaceRole, 'buyer'>, LocalizedText> = {
  seller: { fr: 'Vendeur', en: 'Seller', ar: 'بائع' },
  agent: { fr: 'Agent Indépendant', en: 'Independent agent', ar: 'وكيل مستقل' },
  agency: { fr: "Directeur d'Agence", en: 'Agency director', ar: 'مدير وكالة' },
  developer: { fr: 'Promoteur', en: 'Developer', ar: 'مطوّر عقاري' }
};

export const TEAM_ROLE_LABELS: Record<TeamSeatRole, LocalizedText> = {
  owner: { fr: 'Propriétaire', en: 'Owner', ar: 'مالك' },
  manager: { fr: 'Manager', en: 'Manager', ar: 'مدير' },
  agent: { fr: 'Agent', en: 'Agent', ar: 'وكيل' },
  assistant: { fr: 'Assistant', en: 'Assistant', ar: 'مساعد' }
};

const buyer = (
  name: string,
  initials: string,
  city: string,
  profile: LocalizedText,
  phoneMasked: string,
  phoneFull: string
): DealParty => ({ name, initials, city, profile, phoneMasked, phoneFull });

export const DEMO_DEALS: WorkspaceDeal[] = [];
export const DEMO_PITCHES: WorkspacePitch[] = [];
export const DEMO_TEAM: TeamMember[] = [];
export const TEAM_SEAT_CAP = 5;

export const DEMO_PROJECTS: DeveloperProject[] = [];
export const MONTHLY_COMMISSION: { month: string; mad: number; aed: number }[] = [];
export const ZONE_CONVERSION: { zone: string; rate: number }[] = [];
export function loc(text: LocalizedText, locale: string): string {
  if (locale === 'ar') return text.ar;
  if (locale === 'en') return text.en;
  return text.fr;
}

export function estimatedCommission(deal: Pick<WorkspaceDeal, 'price' | 'commissionRate'>): number {
  return Math.round(deal.price * deal.commissionRate);
}

export function dealsForMarket(deals: WorkspaceDeal[], market: MarketFilter): WorkspaceDeal[] {
  if (market === 'all') return deals;
  return deals.filter((d) => (market === 'ma' ? d.country === 'MA' : d.country === 'AE'));
}

export function isWorkspaceRole(value: string | null): value is WorkspaceRole {
  return value === 'seller' || value === 'agent' || value === 'agency' || value === 'developer' || value === 'buyer';
}

export function previewRole(role: WorkspaceRole): Exclude<WorkspaceRole, 'buyer'> {
  return role === 'buyer' ? 'agent' : role;
}
