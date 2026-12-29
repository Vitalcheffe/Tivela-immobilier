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

export const DEMO_DEALS: WorkspaceDeal[] = [
  {
    id: 'CAS-01842',
    stage: 'lead',
    title: { fr: 'Villa Bouskoura Golf', en: 'Bouskoura Golf villa', ar: 'فيلا بوسكورة غولف' },
    zone: 'Bouskoura',
    city: 'Casablanca',
    country: 'MA',
    price: 8_900_000,
    currency: 'MAD',
    commissionRate: 0.025,
    matchScore: 86,
    urgency: 'medium',
    agent: { initials: 'SM', name: 'Sara Mansouri' },
    nextAction: '2026-12-31',
    nextActionLabel: { fr: 'Appel de qualification', en: 'Qualification call', ar: 'مكالمة تأهيل' },
    buyer: buyer('Amine R.', 'AR', 'Casablanca', { fr: 'Famille, primo-accédant villa', en: 'Family, first villa purchase', ar: 'عائلة، أول شراء فيلا' }, '+212 6•• ••• •41', '+212 661 204 841'),
    seller: buyer('Leïla B.', 'LB', 'Bouskoura', { fr: 'Propriétaire résidente', en: 'Resident owner', ar: 'مالكة مقيمة' }, '+212 6•• ••• •18', '+212 662 118 418'),
    timeline: [
      { at: '2026-12-26', label: { fr: 'Lead inbound via concierge', en: 'Inbound lead via concierge', ar: 'عميل وارد عبر الكونسيرج' } },
      { at: '2026-12-27', label: { fr: 'Score de matching 86', en: 'Match score 86', ar: 'درجة التوافق 86' } }
    ],
    documents: [
      { id: 'titre', done: false },
      { id: 'mandat', done: false },
      { id: 'kyc', done: false },
      { id: 'compromis', done: false }
    ],
    split: { agent: 55, tivela: 20, agency: 25 },
    mandateAccepted: false,
    listingId: 'M-BSK-01'
  },
  {
    id: 'CAS-01901',
    stage: 'lead',
    title: { fr: 'Penthouse Anfa Céleste', en: 'Anfa Céleste penthouse', ar: 'بنتهاوس أنفا سيليست' },
    zone: 'Anfa',
    city: 'Casablanca',
    country: 'MA',
    price: 12_500_000,
    currency: 'MAD',
    commissionRate: 0.02,
    matchScore: 74,
    urgency: 'low',
    agent: { initials: 'KB', name: 'Karim Benali' },
    nextAction: '2027-01-03',
    nextActionLabel: { fr: 'Envoi brochure off-market', en: 'Send off-market brochure', ar: 'إرسال كتيّب خارج السوق' },
    buyer: buyer('Nadia K.', 'NK', 'Rabat', { fr: 'Investisseuse MRE', en: 'MRE investor', ar: 'مستثمرة من الجالية' }, '+212 6•• ••• •07', '+212 670 441 207'),
    seller: buyer('Atlas Horizon', 'AH', 'Casablanca', { fr: 'Promoteur — stock résiduel', en: 'Developer — residual stock', ar: 'مطوّر — مخزون متبقٍ' }, '+212 5•• ••• •90', '+212 522 480 190'),
    timeline: [{ at: '2026-12-28', label: { fr: 'Demande de visite Anfa', en: 'Anfa viewing request', ar: 'طلب زيارة أنفا' } }],
    documents: [
      { id: 'titre', done: false },
      { id: 'mandat', done: true },
      { id: 'kyc', done: false },
      { id: 'compromis', done: false }
    ],
    split: { agent: 50, tivela: 20, agency: 30 },
    mandateAccepted: true
  },
  {
    id: 'DXB-04219',
    stage: 'qualify',
    title: { fr: '3 ch. terrasse — Dubai Hills', en: '3 bed terrace — Dubai Hills', ar: 'ثلاث غرف مع تراس — دبي هيلز' },
    zone: 'Dubai Hills',
    city: 'Dubai',
    country: 'AE',
    price: 2_450_000,
    currency: 'AED',
    commissionRate: 0.02,
    matchScore: 91,
    urgency: 'high',
    agent: { initials: 'OH', name: 'Omar Haddad' },
    nextAction: '2026-12-30',
    nextActionLabel: { fr: 'Preuve de fonds', en: 'Proof of funds', ar: 'إثبات الأموال' },
    buyer: buyer('James W.', 'JW', 'London', { fr: 'Investisseur Europe, ticket cash', en: 'European investor, cash ticket', ar: 'مستثمر أوروبي، دفع نقدي' }, '+971 5• ••• ••62', '+971 50 441 2262'),
    seller: buyer('Emerald Desert', 'ED', 'Dubai', { fr: 'Promoteur family estates', en: 'Family estates developer', ar: 'مطوّر عقارات عائلية' }, '+971 4• ••• ••11', '+971 4 399 2211'),
    timeline: [
      { at: '2026-12-22', label: { fr: 'Lead qualifié budget AED', en: 'Lead qualified on AED budget', ar: 'تأهيل العميل وفق ميزانية الدرهم' } },
      { at: '2026-12-28', label: { fr: 'KYC demandé', en: 'KYC requested', ar: 'طلب اعرف عميلك' } }
    ],
    documents: [
      { id: 'titre', done: false },
      { id: 'mandat', done: true },
      { id: 'kyc', done: false },
      { id: 'compromis', done: false }
    ],
    split: { agent: 60, tivela: 15, agency: 25 },
    mandateAccepted: true
  },
  {
    id: 'CAS-01770',
    stage: 'qualify',
    title: { fr: 'Appartement traversant Anfa', en: 'Through-apartment Anfa', ar: 'شقة متقاطعة أنفا' },
    zone: 'Anfa',
    city: 'Casablanca',
    country: 'MA',
    price: 4_900_000,
    currency: 'MAD',
    commissionRate: 0.025,
    matchScore: 79,
    urgency: 'medium',
    agent: { initials: 'SM', name: 'Sara Mansouri' },
    nextAction: '2027-01-02',
    nextActionLabel: { fr: 'Visio financement', en: 'Financing video call', ar: 'مكالمة تمويل' },
    buyer: buyer('Youssef M.', 'YM', 'Casablanca', { fr: 'Cadre, résidence principale', en: 'Executive, primary residence', ar: 'إطار، سكن رئيسي' }, '+212 6•• ••• •55', '+212 661 908 355'),
    seller: buyer('Rania T.', 'RT', 'Anfa', { fr: 'Vente succession', en: 'Estate sale', ar: 'بيع تركة' }, '+212 6•• ••• •33', '+212 662 770 133'),
    timeline: [{ at: '2026-12-24', label: { fr: 'Budget confirmé 5,1 M MAD', en: 'Budget confirmed 5.1M MAD', ar: 'تأكيد الميزانية 5.1 مليون درهم' } }],
    documents: [
      { id: 'titre', done: true },
      { id: 'mandat', done: true },
      { id: 'kyc', done: false },
      { id: 'compromis', done: false }
    ],
    split: { agent: 55, tivela: 20, agency: 25 },
    mandateAccepted: true
  },
  {
    id: 'CAS-01888',
    stage: 'visit',
    title: { fr: 'Villa contemporaine Californie', en: 'Contemporary villa Californie', ar: 'فيلا معاصرة كاليفورنيا' },
    zone: 'Californie',
    city: 'Casablanca',
    country: 'MA',
    price: 15_200_000,
    currency: 'MAD',
    commissionRate: 0.02,
    matchScore: 88,
    urgency: 'high',
    agent: { initials: 'KB', name: 'Karim Benali' },
    nextAction: '2026-12-30',
    nextActionLabel: { fr: 'Visite 11:00', en: 'Viewing 11:00', ar: 'زيارة 11:00' },
    buyer: buyer('Sofia L.', 'SL', 'Paris', { fr: 'MRE, retour Casablanca', en: 'MRE relocating to Casablanca', ar: 'من الجالية، عودة إلى الدار البيضاء' }, '+33 6•• ••• •24', '+33 6 18 44 22 24'),
    seller: buyer('Mehdi A.', 'MA', 'Californie', { fr: 'Propriétaire, mandat exclusif', en: 'Owner, exclusive mandate', ar: 'مالك، وكالة حصرية' }, '+212 6•• ••• •89', '+212 661 330 889'),
    timeline: [
      { at: '2026-12-20', label: { fr: 'Mandat exclusif signé', en: 'Exclusive mandate signed', ar: 'توقيع وكالة حصرية' } },
      { at: '2026-12-28', label: { fr: 'Visite calée 30 déc.', en: 'Viewing set 30 Dec', ar: 'تحديد الزيارة 30 ديسمبر' } }
    ],
    documents: [
      { id: 'titre', done: true },
      { id: 'mandat', done: true },
      { id: 'kyc', done: true },
      { id: 'compromis', done: false }
    ],
    split: { agent: 50, tivela: 20, agency: 30 },
    mandateAccepted: true
  },
  {
    id: 'DXB-04301',
    stage: 'visit',
    title: { fr: 'Villa Palm Jumeirah frond', en: 'Palm Jumeirah frond villa', ar: 'فيلا نخلة جميرا' },
    zone: 'Palm Jumeirah',
    city: 'Dubai',
    country: 'AE',
    price: 18_400_000,
    currency: 'AED',
    commissionRate: 0.02,
    matchScore: 93,
    urgency: 'high',
    agent: { initials: 'OH', name: 'Omar Haddad' },
    nextAction: '2026-12-31',
    nextActionLabel: { fr: 'Visite privée sunset', en: 'Private sunset viewing', ar: 'زيارة خاصة عند الغروب' },
    buyer: buyer('Fatima Z.', 'FZ', 'Riyadh', { fr: 'Family office Golfe', en: 'Gulf family office', ar: 'مكتب عائلي خليجي' }, '+966 5• ••• ••40', '+966 50 118 7740'),
    seller: buyer('Crescent Waterfront', 'CW', 'Dubai', { fr: 'Revente signature Palm', en: 'Signature Palm resale', ar: 'إعادة بيع مميزة على النخلة' }, '+971 4• ••• ••08', '+971 4 455 7708'),
    timeline: [{ at: '2026-12-27', label: { fr: 'NDA + visite privée', en: 'NDA + private viewing', ar: 'اتفاقية سرية + زيارة خاصة' } }],
    documents: [
      { id: 'titre', done: true },
      { id: 'mandat', done: true },
      { id: 'kyc', done: true },
      { id: 'compromis', done: false }
    ],
    split: { agent: 45, tivela: 20, agency: 35 },
    mandateAccepted: true
  },
  {
    id: 'DXB-04208',
    stage: 'offer',
    title: { fr: '3 ch. vue mer Palm Jumeirah', en: '3 bed sea view Palm Jumeirah', ar: 'ثلاث غرف إطلالة بحر نخلة جميرا' },
    zone: 'Palm Jumeirah',
    city: 'Dubai',
    country: 'AE',
    price: 3_200_000,
    currency: 'AED',
    commissionRate: 0.02,
    matchScore: 84,
    urgency: 'medium',
    agent: { initials: 'OH', name: 'Omar Haddad' },
    nextAction: '2027-01-04',
    nextActionLabel: { fr: 'Contre-offre vendeur', en: 'Seller counter-offer', ar: 'عرض مقابل من البائع' },
    buyer: buyer('Helena P.', 'HP', 'Lisbon', { fr: 'Investisseuse locative', en: 'Yield investor', ar: 'مستثمرة إيجارية' }, '+351 9•• ••• •16', '+351 91 220 4416'),
    seller: buyer('Omar S.', 'OS', 'Dubai', { fr: 'Propriétaire non-résident', en: 'Non-resident owner', ar: 'مالك غير مقيم' }, '+971 5• ••• ••73', '+971 55 209 1173'),
    timeline: [
      { at: '2026-12-18', label: { fr: 'Offre 3,05 M AED', en: 'Offer 3.05M AED', ar: 'عرض 3.05 مليون درهم' } },
      { at: '2026-12-26', label: { fr: 'Contre-offre 3,18 M AED', en: 'Counter 3.18M AED', ar: 'عرض مقابل 3.18 مليون درهم' } }
    ],
    documents: [
      { id: 'titre', done: true },
      { id: 'mandat', done: true },
      { id: 'kyc', done: true },
      { id: 'compromis', done: false }
    ],
    split: { agent: 55, tivela: 20, agency: 25 },
    mandateAccepted: true
  },
  {
    id: 'CAS-02011',
    stage: 'compromis',
    title: { fr: 'Villa patio Californie', en: 'Patio villa Californie', ar: 'فيلا بفناء كاليفورنيا' },
    zone: 'Californie',
    city: 'Casablanca',
    country: 'MA',
    price: 11_800_000,
    currency: 'MAD',
    commissionRate: 0.025,
    matchScore: 90,
    urgency: 'high',
    agent: { initials: 'SM', name: 'Sara Mansouri' },
    nextAction: '2027-01-06',
    nextActionLabel: { fr: 'Signature compromis', en: 'Compromis signing', ar: 'توقيع الوعد بالبيع' },
    buyer: buyer('Hicham D.', 'HD', 'Casablanca', { fr: 'Achat cash, notaire désigné', en: 'Cash purchase, notary appointed', ar: 'شراء نقدي، موثق معيّن' }, '+212 6•• ••• •62', '+212 661 540 262'),
    seller: buyer('Inès C.', 'IC', 'Californie', { fr: 'Vente pour relocation Dubaï', en: 'Sale for Dubai relocation', ar: 'بيع بسبب الانتقال إلى دبي' }, '+212 6•• ••• •12', '+212 662 901 512'),
    timeline: [
      { at: '2026-12-15', label: { fr: 'Offre acceptée 11,8 M MAD', en: 'Offer accepted 11.8M MAD', ar: 'قبول العرض 11.8 مليون درهم' } },
      { at: '2026-12-27', label: { fr: 'Compromis en relecture notaire', en: 'Compromis with notary', ar: 'الوعد بالبيع لدى الموثق' } }
    ],
    documents: [
      { id: 'titre', done: true },
      { id: 'mandat', done: true },
      { id: 'kyc', done: true },
      { id: 'compromis', done: false }
    ],
    split: { agent: 50, tivela: 20, agency: 30 },
    mandateAccepted: true
  },
  {
    id: 'DXB-04240',
    stage: 'closed',
    title: { fr: 'Villa golf Dubai Hills', en: 'Dubai Hills golf villa', ar: 'فيلا غولف دبي هيلز' },
    zone: 'Dubai Hills',
    city: 'Dubai',
    country: 'AE',
    price: 7_650_000,
    currency: 'AED',
    commissionRate: 0.02,
    matchScore: 95,
    urgency: 'low',
    agent: { initials: 'OH', name: 'Omar Haddad' },
    nextAction: '2026-12-18',
    nextActionLabel: { fr: 'Commission encaissée', en: 'Commission collected', ar: 'تحصيل العمولة' },
    buyer: buyer('Khalid N.', 'KN', 'Abu Dhabi', { fr: 'Résidence secondaire', en: 'Second home', ar: 'سكن ثانوي' }, '+971 5• ••• ••29', '+971 50 772 3329'),
    seller: buyer('Emerald Desert', 'ED', 'Dubai', { fr: 'Livraison Q4 2026', en: 'Handover Q4 2026', ar: 'التسليم الربع الرابع 2026' }, '+971 4• ••• ••11', '+971 4 399 2211'),
    timeline: [
      { at: '2026-11-30', label: { fr: 'Form F DLD déposé', en: 'DLD Form F filed', ar: 'إيداع نموذج F' } },
      { at: '2026-12-18', label: { fr: 'Transfert DLD clos', en: 'DLD transfer closed', ar: 'إغلاق نقل دائرة الأراضي' } }
    ],
    documents: [
      { id: 'titre', done: true },
      { id: 'mandat', done: true },
      { id: 'kyc', done: true },
      { id: 'compromis', done: true }
    ],
    split: { agent: 45, tivela: 20, agency: 35 },
    mandateAccepted: true
  },
  {
    id: 'CAS-01602',
    stage: 'closed',
    title: { fr: 'Duplex jardin Bouskoura', en: 'Bouskoura garden duplex', ar: 'دوبلكس بحديقة بوسكورة' },
    zone: 'Bouskoura',
    city: 'Casablanca',
    country: 'MA',
    price: 6_400_000,
    currency: 'MAD',
    commissionRate: 0.025,
    matchScore: 82,
    urgency: 'low',
    agent: { initials: 'KB', name: 'Karim Benali' },
    nextAction: '2026-12-12',
    nextActionLabel: { fr: 'Acte authentique signé', en: 'Deed signed', ar: 'توقيع العقد النهائي' },
    buyer: buyer('Meryem F.', 'MF', 'Casablanca', { fr: 'Primo-accédante', en: 'First-time buyer', ar: 'مشترية لأول مرة' }, '+212 6•• ••• •70', '+212 661 118 770'),
    seller: buyer('Atlas Horizon', 'AH', 'Bouskoura', { fr: 'Livraison immédiate', en: 'Immediate handover', ar: 'تسليم فوري' }, '+212 5•• ••• •90', '+212 522 480 190'),
    timeline: [{ at: '2026-12-12', label: { fr: 'Acte signé, commission due', en: 'Deed signed, commission due', ar: 'توقيع العقد، العمولة مستحقة' } }],
    documents: [
      { id: 'titre', done: true },
      { id: 'mandat', done: true },
      { id: 'kyc', done: true },
      { id: 'compromis', done: true }
    ],
    split: { agent: 55, tivela: 20, agency: 25 },
    mandateAccepted: true
  }
];

export const DEMO_LISTING: SellerListing = {
  id: 'M-BSK-01',
  title: { fr: 'Villa Bouskoura Golf — 5 chambres', en: 'Bouskoura Golf villa — 5 bedrooms', ar: 'فيلا بوسكورة غولف — 5 غرف' },
  zone: 'Bouskoura',
  city: 'Casablanca',
  country: 'MA',
  price: 8_900_000,
  currency: 'MAD',
  surface: 420,
  bedrooms: 5,
  mandateStatus: { fr: 'Mandat ouvert — 4 pitches reçus', en: 'Open mandate — 4 pitches in', ar: 'وكالة مفتوحة — 4 عروض' }
};

export const DEMO_PITCHES: WorkspacePitch[] = [
  {
    id: 'P-01',
    listingId: 'M-BSK-01',
    firm: 'Atlas Partners Casa',
    initials: 'AP',
    kind: 'agency',
    commissionPct: 2.0,
    exclusivityMonths: 6,
    marketing: {
      fr: 'Shooting éditorial, portails premium Casa + MRE, 2 visites privées / semaine.',
      en: 'Editorial shoot, Casa + MRE premium portals, two private viewings a week.',
      ar: 'تصوير تحريري، بوابات الدار البيضاء والجالية، زيارتان خاصتان أسبوعياً.'
    },
    trackRecord: { fr: '18 ventes Bouskoura / Anfa en 24 mois', en: '18 Bouskoura / Anfa sales in 24 months', ar: '18 صفقة بوسكورة / أنفا خلال 24 شهراً' },
    dealsClosed: 18,
    verified: true
  },
  {
    id: 'P-02',
    listingId: 'M-BSK-01',
    firm: 'Nadia El Mansouri',
    initials: 'NE',
    kind: 'agent',
    commissionPct: 2.5,
    exclusivityMonths: 3,
    marketing: {
      fr: 'Réseau family offices, off-market uniquement, reporting hebdo vendeur.',
      en: 'Family-office network, off-market only, weekly seller reporting.',
      ar: 'شبكة مكاتب عائلية، خارج السوق فقط، تقرير أسبوعي للبائع.'
    },
    trackRecord: { fr: '9 villas > 8 M MAD closées', en: '9 villas above 8M MAD closed', ar: '9 فلل فوق 8 ملايين درهم' },
    dealsClosed: 9,
    verified: true
  },
  {
    id: 'P-03',
    listingId: 'M-BSK-01',
    firm: 'Médina Prestige Advisory',
    initials: 'MP',
    kind: 'agency',
    commissionPct: 2.2,
    exclusivityMonths: 4,
    marketing: {
      fr: 'Campagne FR/AR, open-house golf, ciblage diaspora Golfe.',
      en: 'FR/AR campaign, golf open-house, Gulf diaspora targeting.',
      ar: 'حملة فرنسية/عربية، يوم مفتوح على الغولف، استهداف الجالية الخليجية.'
    },
    trackRecord: { fr: '12 mandats exclusifs actifs', en: '12 active exclusive mandates', ar: '12 وكالة حصرية نشطة' },
    dealsClosed: 12,
    verified: false
  },
  {
    id: 'P-04',
    listingId: 'M-BSK-01',
    firm: 'Karim Benali',
    initials: 'KB',
    kind: 'agent',
    commissionPct: 2.4,
    exclusivityMonths: 5,
    marketing: {
      fr: 'Dossier Tivela, matching acheteurs déjà scorés, visite sous 72 h.',
      en: 'Tivela file, scored-buyer matching, viewing within 72 hours.',
      ar: 'ملف تيڤيلا، مطابقة مشترين مقيّمين، زيارة خلال 72 ساعة.'
    },
    trackRecord: { fr: 'Agent Tivela — 11 closings 2026', en: 'Tivela agent — 11 closings in 2026', ar: 'وكيل تيڤيلا — 11 إغلاقاً في 2026' },
    dealsClosed: 11,
    verified: true
  }
];

export const DEMO_TEAM: TeamMember[] = [
  { id: 'T-01', name: 'Yasmine El Fassi', initials: 'YE', email: 'yasmine@atlas-demo.tivela', role: 'owner', market: 'both', active: true },
  { id: 'T-02', name: 'Karim Benali', initials: 'KB', email: 'karim@atlas-demo.tivela', role: 'manager', market: 'MA', active: true },
  { id: 'T-03', name: 'Sara Mansouri', initials: 'SM', email: 'sara@atlas-demo.tivela', role: 'agent', market: 'MA', active: true },
  { id: 'T-04', name: 'Omar Haddad', initials: 'OH', email: 'omar@atlas-demo.tivela', role: 'agent', market: 'AE', active: true }
];

export const TEAM_SEAT_CAP = 5;

export const DEMO_PROJECTS: DeveloperProject[] = [
  {
    id: 'PR-01',
    name: { fr: 'Villas Les Cèdres', en: 'Les Cèdres Villas', ar: 'فلل الأرز' },
    developer: 'Atlas Horizon Development',
    zone: 'Bouskoura',
    city: 'Casablanca',
    country: 'MA',
    unitsTotal: 42,
    unitsSold: 27,
    priceFrom: 7_800_000,
    currency: 'MAD',
    delivery: { fr: 'T3 2027', en: 'Q3 2027', ar: 'الربع 3 2027' }
  },
  {
    id: 'PR-02',
    name: { fr: 'Résidence Anfa Céleste', en: 'Anfa Céleste Residence', ar: 'إقامة أنفا سيليست' },
    developer: 'Atlas Horizon Development',
    zone: 'Anfa',
    city: 'Casablanca',
    country: 'MA',
    unitsTotal: 48,
    unitsSold: 31,
    priceFrom: 4_900_000,
    currency: 'MAD',
    delivery: { fr: 'T4 2027', en: 'Q4 2027', ar: 'الربع 4 2027' }
  },
  {
    id: 'PR-03',
    name: { fr: 'Californie Garden Houses', en: 'Californie Garden Houses', ar: 'بيوت حدائق كاليفورنيا' },
    developer: 'Atlas Horizon Development',
    zone: 'Californie',
    city: 'Casablanca',
    country: 'MA',
    unitsTotal: 16,
    unitsSold: 6,
    priceFrom: 9_400_000,
    currency: 'MAD',
    delivery: { fr: 'T2 2028', en: 'Q2 2028', ar: 'الربع 2 2028' }
  },
  {
    id: 'PR-04',
    name: { fr: 'Palm Signature Residences', en: 'Palm Signature Residences', ar: 'إقامات نخلة سيغنتشر' },
    developer: 'Crescent Waterfront Developers',
    zone: 'Palm Jumeirah',
    city: 'Dubai',
    country: 'AE',
    unitsTotal: 64,
    unitsSold: 41,
    priceFrom: 3_150_000,
    currency: 'AED',
    delivery: { fr: 'T4 2027', en: 'Q4 2027', ar: 'الربع 4 2027' }
  },
  {
    id: 'PR-05',
    name: { fr: 'Hills Park Villas', en: 'Hills Park Villas', ar: 'فلل هيلز بارك' },
    developer: 'Emerald Desert Estates',
    zone: 'Dubai Hills',
    city: 'Dubai',
    country: 'AE',
    unitsTotal: 28,
    unitsSold: 19,
    priceFrom: 6_900_000,
    currency: 'AED',
    delivery: { fr: 'T2 2027', en: 'Q2 2027', ar: 'الربع 2 2027' }
  }
];

export const MONTHLY_COMMISSION = [
  { month: 'Jul', mad: 186_000, aed: 42_000 },
  { month: 'Aoû', mad: 214_000, aed: 51_000 },
  { month: 'Sep', mad: 198_000, aed: 63_000 },
  { month: 'Oct', mad: 256_000, aed: 58_000 },
  { month: 'Nov', mad: 241_000, aed: 77_000 },
  { month: 'Déc', mad: 312_000, aed: 91_000 }
];

export const ZONE_CONVERSION = [
  { zone: 'Bouskoura', rate: 0.34 },
  { zone: 'Anfa', rate: 0.29 },
  { zone: 'Californie', rate: 0.41 },
  { zone: 'Palm Jumeirah', rate: 0.27 },
  { zone: 'Dubai Hills', rate: 0.38 }
];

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
