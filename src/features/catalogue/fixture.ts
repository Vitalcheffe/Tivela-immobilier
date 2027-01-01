/**
 * Fixture catalogue clairement étiquetée.
 * Chargée uniquement si TIVELA_CATALOGUE_FIXTURE=1 et hors production Vercel.
 */
import type { DeveloperProject, Property } from '@/lib/types';
import type { ImmersivePublicPayload, ProgrammeLot } from '@/features/offplan-immersive/types';
import type { CatalogueProgrammeBundle, DeveloperPublicProfile, PlanHotspot, ProgrammeFaqItem } from './types';
import { toOffPlanProgramme } from '@/lib/programmes';
import { isCatalogueFixtureEnabled } from './fixture-flag';

export const FIXTURE_PROGRAMME_SLUG = 'fixture-anfa-residence';
export const FIXTURE_PROGRAMME_SLUG_AE = 'fixture-marina-quay';
export const FIXTURE_LISTING_SLUG = 'fixture-villa-anfa';
export const FIXTURE_DEVELOPER_SLUG = 'fixture-atlas-developpement';

const PAYMENT = [
  { label_fr: 'Réservation', label_en: 'Reservation', label_ar: 'حجز', pct: 10, due: '2026-12' },
  { label_fr: 'Démarrage chantier', label_en: 'Construction start', label_ar: 'بدء الأشغال', pct: 20, due: '2027-03' },
  { label_fr: 'Gros œuvre', label_en: 'Structure', label_ar: 'الهيكل', pct: 30, due: '2027-07' },
  { label_fr: 'Livraison', label_en: 'Handover', label_ar: 'التسليم', pct: 30, due: '2027-12' },
  { label_fr: 'Post-livraison', label_en: 'Post-handover', label_ar: 'بعد التسليم', pct: 10, due: '2028-06' }
];

function lot(
  id: string,
  code: string,
  floor: string,
  stack: string,
  status: ProgrammeLot['status'],
  price: number,
  extra?: Partial<ProgrammeLot>
): ProgrammeLot {
  return {
    id,
    project_id: 'fixture-project-ma',
    code,
    status,
    surface: extra?.surface ?? 86,
    price,
    currency: 'MAD',
    bedrooms: extra?.bedrooms ?? 2,
    orientation: extra?.orientation ?? 'Sud',
    floor_label: floor,
    plan_image_url: '/media/fixture/floor-t2.svg',
    typology: extra?.typology ?? 'T2',
    stack,
    view_label: extra?.view_label ?? 'Jardin',
    bathrooms: extra?.bathrooms ?? 2,
    unit_type_id: extra?.unit_type_id ?? 't2',
    balcony_orientation: extra?.balcony_orientation ?? extra?.orientation ?? 'Sud',
    building_label: extra?.building_label ?? 'Bâtiment A'
  };
}

const LOTS: ProgrammeLot[] = [
  lot('fl-101', 'A-101', '1', '01', 'disponible', 2450000, { balcony_orientation: 'Sud', building_label: 'Bâtiment A' }),
  lot('fl-102', 'A-102', '1', '02', 'optionne', 2520000, { orientation: 'Ouest', view_label: 'Rue' }),
  lot('fl-103', 'A-103', '1', '03', 'vendu', 2380000),
  lot('fl-201', 'A-201', '2', '01', 'disponible', 2580000, { view_label: 'Parc' }),
  lot('fl-202', 'A-202', '2', '02', 'reserve', 2640000),
  lot('fl-203', 'A-203', '2', '03', 'disponible', 2490000, { bedrooms: 3, surface: 112, typology: 'T3', unit_type_id: 't3' }),
  lot('fl-301', 'A-301', '3', '01', 'disponible', 2720000, { view_label: 'Parc' }),
  lot('fl-302', 'A-302', '3', '02', 'disponible', 2780000),
  lot('fl-303', 'A-303', '3', '03', 'optionne', 2690000, { bedrooms: 3, surface: 118, typology: 'T3', unit_type_id: 't3' })
];

const PROJECT_MA: DeveloperProject = {
  id: 'fixture-project-ma',
  developer_user_id: 'fixture-dev',
  title: 'Anfa Résidence — fixture',
  slug: FIXTURE_PROGRAMME_SLUG,
  city: 'Casablanca',
  zone: 'Anfa',
  country: 'MA',
  units_total: 9,
  units_available: 5,
  price_from_mad: 2380000,
  price_from_aed: null,
  delivery_quarter: 'T4 2027',
  status: 'selling',
  created_at: '2026-11-01T00:00:00.000Z',
  is_demo: true,
  developer_name: 'Atlas Développement — fixture',
  developer_slug: FIXTURE_DEVELOPER_SLUG,
  title_fr: 'Anfa Résidence — fixture',
  title_en: 'Anfa Residence — fixture',
  title_ar: 'إقامة أنفا — نموذج اختبار',
  description_fr:
    'Fixture de test Tivela. Résidence fictive à Anfa pour valider la page programme : plans, lots, paiement, chantier. Jamais affichée en production.',
  description_en:
    'Tivela test fixture. Fictional Anfa residence used to validate the programme page: plans, lots, payment, construction. Never shown in production.',
  description_ar:
    'نموذج اختبار تيڤيلا. إقامة خيالية في أنفا للتحقق من صفحة المشروع. لا تُعرض في الإنتاج.',
  lat: 33.5883,
  lng: -7.6326,
  cover_src: '/media/editorial/villa-lumen.jpg',
  gallery: [
    { src: '/media/editorial/villa-lumen.jpg', alt_fr: 'Façade — photo éditoriale', alt_en: 'Facade — editorial photo', alt_ar: 'واجهة — صورة تحريرية' },
    { src: '/media/editorial/interior-luxe.webp', alt_fr: 'Séjour', alt_en: 'Living room', alt_ar: 'صالة' },
    { src: '/media/editorial/interior-kitchen-luxe.jpg', alt_fr: 'Cuisine', alt_en: 'Kitchen', alt_ar: 'مطبخ' },
    { src: '/media/editorial/villa-pool-white.jpg', alt_fr: 'Bassin', alt_en: 'Pool', alt_ar: 'مسبح' },
    { src: '/media/editorial/interior-bath.jpg', alt_fr: 'Salle de bain', alt_en: 'Bathroom', alt_ar: 'حمام' }
  ],
  payment_plan: PAYMENT,
  milestones: [
    { id: 'm1', label_fr: 'Terrassement', label_en: 'Earthworks', label_ar: 'الحفر', date: '2026-03', done: true, progress_pct: 100 },
    { id: 'm2', label_fr: 'Gros œuvre', label_en: 'Structure', label_ar: 'الهيكل', date: '2026-11', done: false, progress_pct: 55 },
    { id: 'm3', label_fr: 'Livraison', label_en: 'Handover', label_ar: 'التسليم', date: '2027-12', done: false, progress_pct: 0 }
  ],
  unit_types: [
    {
      id: 't2',
      name_fr: 'T2 jardin',
      name_en: '2-bed garden',
      name_ar: 'غرفتين حديقة',
      bedrooms: 2,
      surface_min: 82,
      surface_max: 90,
      price_from: 2380000,
      price_to: 2780000,
      currency: 'MAD',
      available: 4
    },
    {
      id: 't3',
      name_fr: 'T3 parc',
      name_en: '3-bed park',
      name_ar: 'ثلاث غرف مطل على الحديقة',
      bedrooms: 3,
      surface_min: 110,
      surface_max: 120,
      price_from: 2490000,
      price_to: 2690000,
      currency: 'MAD',
      available: 1
    }
  ],
  floor_plans: [
    { id: 'fp-t2', src: '/media/fixture/floor-t2.svg', label_fr: 'Plan T2', label_en: '2-bed plan', label_ar: 'مخطط غرفتين', unit_type_id: 't2' }
  ],
  amenities_fr: ['Piscine', 'Conciergerie', 'Parking sous-sol'],
  amenities_en: ['Pool', 'Concierge', 'Basement parking'],
  amenities_ar: ['مسبح', 'استقبال', 'موقف سفلي'],
  progress_pct: 55,
  brochure_url: null,
  hero_video_url: null,
  currency: 'MAD',
  faq: [
    {
      q_fr: 'Cette fiche est-elle un vrai programme ?',
      q_en: 'Is this a real programme?',
      q_ar: 'هل هذا مشروع حقيقي؟',
      a_fr: 'Non. C’est une fixture de test, visible uniquement hors production.',
      a_en: 'No. This is a test fixture, visible only outside production.',
      a_ar: 'لا. هذا نموذج اختبار يظهر خارج الإنتاج فقط.'
    }
  ],
  escrow_account: 'FIXTURE-ESCROW-MA',
  title_reference: 'FIXTURE-TF-000',
  building_permit: 'FIXTURE-PC-000',
  handover_date: '2027-12-15'
};

const PROJECT_AE: DeveloperProject = {
  ...PROJECT_MA,
  id: 'fixture-project-ae',
  title: 'Marina Quay — fixture',
  slug: FIXTURE_PROGRAMME_SLUG_AE,
  city: 'Dubai',
  zone: 'Dubai Marina',
  country: 'AE',
  price_from_mad: null,
  price_from_aed: 1850000,
  currency: 'AED',
  lat: 25.0805,
  lng: 55.1403,
  cover_src: '/media/editorial/dubai-marina.jpg',
  title_fr: 'Marina Quay — fixture',
  title_en: 'Marina Quay — fixture',
  title_ar: 'مارينا كواي — نموذج اختبار',
  developer_name: 'Atlas Développement — fixture',
  rera_permit: 'FIXTURE-RERA-000',
  oqood_ref: 'FIXTURE-OQOOD-000',
  gallery: [
    { src: '/media/editorial/dubai-marina.jpg', alt_fr: 'Marina — photo éditoriale', alt_en: 'Marina — editorial photo', alt_ar: 'المارينا — صورة تحريرية' },
    { src: '/media/editorial/dubai-aerial.webp', alt_fr: 'Vue aérienne', alt_en: 'Aerial view', alt_ar: 'منظر جوي' }
  ]
};

const HOTSPOTS: PlanHotspot[] = [
  {
    id: 'hs-a',
    sheet_id: 'sheet-master',
    kind: 'building',
    label_fr: 'Bâtiment A',
    label_en: 'Building A',
    label_ar: 'المبنى أ',
    polygon: [
      { x: 0.08, y: 0.13 },
      { x: 0.33, y: 0.13 },
      { x: 0.33, y: 0.44 },
      { x: 0.08, y: 0.44 }
    ],
    target_sheet_id: 'sheet-floor-1',
    target_floor_label: '1'
  },
  {
    id: 'hs-p2',
    sheet_id: 'sheet-master',
    kind: 'phase',
    label_fr: 'Phase 2',
    label_en: 'Phase 2',
    label_ar: 'المرحلة 2',
    polygon: [
      { x: 0.52, y: 0.51 },
      { x: 0.92, y: 0.51 },
      { x: 0.92, y: 0.86 },
      { x: 0.52, y: 0.86 }
    ],
    target_sheet_id: null,
    target_floor_label: null
  }
];

function immersiveFor(project: DeveloperProject, lots: ProgrammeLot[]): ImmersivePublicPayload {
  return {
    ok: true,
    project: {
      id: project.id,
      slug: project.slug,
      title: project.title,
      title_fr: project.title_fr ?? null,
      title_en: project.title_en ?? null,
      title_ar: project.title_ar ?? null,
      developer_name: project.developer_name ?? null,
      city: project.city,
      zone: project.zone,
      country: project.country,
      currency: project.currency ?? null,
      cover_src: project.cover_src ?? null,
      brand_accent: '#111111',
      brand_logo_url: null,
      minisite_enabled: true,
      minisite_headline_fr: project.title_fr ?? project.title,
      minisite_headline_en: project.title_en ?? project.title,
      minisite_headline_ar: project.title_ar ?? project.title,
      reservation_deposit: 50000,
      reservation_currency: project.currency ?? 'MAD',
      progress_pct: project.progress_pct ?? null,
      brochure_path: null,
      brochure_url: null,
      hero_video_url: null,
      hero_video_poster: project.cover_src ?? null,
      publication_state: 'published',
      status: project.status ?? 'selling',
      developer_user_id: 'fixture-dev'
    },
    lots,
    sheets: [
      {
        id: 'sheet-master',
        project_id: project.id,
        kind: 'masterplan',
        floor_label: null,
        image_url: project.country === 'AE' ? '/media/editorial/dubai-aerial.webp' : '/media/editorial/aerial-community.jpg',
        image_width: project.country === 'AE' ? 1467 : 2400,
        image_height: project.country === 'AE' ? 2200 : 1800,
        label_fr: 'Plan de masse',
        label_en: 'Masterplan',
        label_ar: 'المخطط العام',
        sort_order: 0,
        source: 'manual'
      },
      {
        id: 'sheet-floor-1',
        project_id: project.id,
        kind: 'floor',
        floor_label: '1',
        image_url: '/media/fixture/floor-t2.svg',
        image_width: 1200,
        image_height: 860,
        furniture_url: '/media/fixture/floor-t2-furniture.svg',
        north_deg: 0,
        rooms: [
          { id: 'r1', label_fr: 'Chambre', label_en: 'Bedroom', label_ar: 'غرفة', surface: 14.2, x: 0.24, y: 0.31 },
          { id: 'r2', label_fr: 'Séjour', label_en: 'Living', label_ar: 'صالة', surface: 28.6, x: 0.68, y: 0.31 },
          { id: 'r3', label_fr: 'Cuisine', label_en: 'Kitchen', label_ar: 'مطبخ', surface: 11.4, x: 0.28, y: 0.74 },
          { id: 'r4', label_fr: 'Terrasse', label_en: 'Terrace', label_ar: 'شرفة', surface: 9.8, x: 0.72, y: 0.74 }
        ],
        label_fr: 'Étage 1',
        label_en: 'Floor 1',
        label_ar: 'الطابق 1',
        sort_order: 1,
        source: 'manual'
      }
    ],
    zones: [
      {
        id: 'z-101',
        sheet_id: 'sheet-floor-1',
        lot_id: lots[0]?.id ?? 'fl-101',
        polygon: [
          { x: 0.05, y: 0.07 },
          { x: 0.4, y: 0.07 },
          { x: 0.4, y: 0.54 },
          { x: 0.05, y: 0.54 }
        ]
      }
    ],
    media: [
      {
        id: 'media-g1',
        project_id: project.id,
        kind: 'gallery',
        url: project.cover_src || '/media/editorial/villa-lumen.jpg',
        poster_url: null,
        title_fr: 'Façade',
        title_en: 'Facade',
        title_ar: 'واجهة',
        sort_order: 0,
        room_category: 'facade'
      }
    ],
    progress: [
      {
        id: 'pr-1',
        project_id: project.id,
        dated_on: '2026-11-12',
        progress_pct: 55,
        note_fr: 'Fixture : gros œuvre en cours.',
        note_en: 'Fixture: structure in progress.',
        note_ar: 'نموذج: الهيكل قيد الإنجاز.',
        photos: ['/media/editorial/villa-dusk.jpg']
      }
    ],
    documents: [
      { id: 'doc-1', kind: 'brochure', title_fr: 'Brochure fixture', title_en: 'Fixture brochure', title_ar: 'كتيب النموذج', gated: true },
      { id: 'doc-2', kind: 'contract', title_fr: 'SPA type fixture', title_en: 'Fixture SPA template', title_ar: 'عقد نموذجي', gated: true }
    ],
    paymentsEnabled: false
  };
}

const DEVELOPER: DeveloperPublicProfile = {
  slug: FIXTURE_DEVELOPER_SLUG,
  name: 'Atlas Développement — fixture',
  city: 'Casablanca',
  country: 'MA',
  description: {
    fr: 'Promoteur de fixture pour les captures de test. Aucun track record réel.',
    en: 'Fixture developer for test screenshots. No real track record.',
    ar: 'مطوّر نموذجي للقطات الاختبار. لا سجل حقيقي.'
  },
  logoUrl: null,
  website: null,
  trackRecord: [
    {
      year: '2024',
      label: { fr: 'Livraison fixture A', en: 'Fixture handover A', ar: 'تسليم نموذجي أ' }
    }
  ]
};

export const FIXTURE_LISTING: Property = {
  id: 'fixture-listing-1',
  slug: FIXTURE_LISTING_SLUG,
  developer_id: FIXTURE_DEVELOPER_SLUG,
  category: 'villa',
  status: 'ready',
  title_fr: 'Villa Anfa — fixture',
  title_en: 'Anfa villa — fixture',
  title_ar: 'فيلا أنفا — نموذج اختبار',
  description_fr: 'Annonce fixture de test. Jamais affichée en production.',
  description_en: 'Test fixture listing. Never shown in production.',
  description_ar: 'إعلان نموذجي للاختبار. لا يُعرض في الإنتاج.',
  city: 'Casablanca',
  neighborhood_slug: 'anfa-prestige',
  base_price: 12500000,
  currency: 'MAD',
  surface_min: 420,
  surface_max: 420,
  bedrooms_min: 5,
  bedrooms_max: 5,
  bathrooms_min: 5,
  bathrooms_max: 5,
  listing_intent: 'sale',
  delivery: 'Immédiat',
  estimated_yield: 0,
  payment_plan: [],
  gallery: [
    { kind: 'photo', src: '/media/editorial/villa-horizon.webp', alt_fr: 'Villa', alt_en: 'Villa', alt_ar: 'فيلا' },
    { kind: 'photo', src: '/media/editorial/interior-living-white.jpg', alt_fr: 'Séjour', alt_en: 'Living', alt_ar: 'صالة' }
  ],
  tags_fr: ['Fixture'],
  tags_en: ['Fixture'],
  tags_ar: ['نموذج'],
  lat: 33.5883,
  lng: -7.6326,
  featured: true,
  is_demo: true
};

export function fixtureProjects(): DeveloperProject[] {
  if (!isCatalogueFixtureEnabled()) return [];
  return [PROJECT_MA, PROJECT_AE];
}

export function fixtureProjectBySlug(slug: string): DeveloperProject | null {
  return fixtureProjects().find((item) => item.slug === slug) ?? null;
}

export function fixtureListingBySlug(slug: string): Property | null {
  if (!isCatalogueFixtureEnabled()) return null;
  return slug === FIXTURE_LISTING_SLUG ? FIXTURE_LISTING : null;
}

export function fixtureListings(): Property[] {
  if (!isCatalogueFixtureEnabled()) return [];
  return [FIXTURE_LISTING];
}

export function fixtureDeveloper(slug: string): DeveloperPublicProfile | null {
  if (!isCatalogueFixtureEnabled()) return null;
  return slug === FIXTURE_DEVELOPER_SLUG ? DEVELOPER : null;
}

export function fixtureBundle(slug: string): CatalogueProgrammeBundle | null {
  const project = fixtureProjectBySlug(slug);
  if (!project) return null;
  const lots = project.country === 'AE' ? LOTS.map((item) => ({ ...item, project_id: project.id, currency: 'AED', price: item.price ? Math.round(item.price / 4) : null })) : LOTS;
  const programme = toOffPlanProgramme(project);
  const faq = Array.isArray((project as DeveloperProject & { faq?: ProgrammeFaqItem[] }).faq)
    ? ((project as DeveloperProject & { faq?: ProgrammeFaqItem[] }).faq as ProgrammeFaqItem[])
    : [];
  return {
    project,
    programme,
    immersive: immersiveFor(project, lots),
    hotspots: project.slug === FIXTURE_PROGRAMME_SLUG ? HOTSPOTS : [],
    faq,
    legal: {
      escrowAccount: (project as DeveloperProject & { escrow_account?: string }).escrow_account ?? null,
      reraPermit: (project as DeveloperProject & { rera_permit?: string }).rera_permit ?? null,
      oqoodRef: (project as DeveloperProject & { oqood_ref?: string }).oqood_ref ?? null,
      titleReference: (project as DeveloperProject & { title_reference?: string }).title_reference ?? null,
      buildingPermit: (project as DeveloperProject & { building_permit?: string }).building_permit ?? null,
      handoverDate: (project as DeveloperProject & { handover_date?: string }).handover_date ?? null
    },
    zone: null,
    pois: [],
    developer: DEVELOPER,
    similar: fixtureProjects()
      .filter((item) => item.slug !== slug)
      .map(toOffPlanProgramme),
    fixture: true
  };
}
