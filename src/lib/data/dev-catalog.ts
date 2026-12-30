/**
 * Catalogue d'exemple — développement local uniquement.
 * Jamais chargé lorsque NODE_ENV ou VERCEL_ENV vaut production/preview.
 * Toutes les fiches sont étiquetées is_demo et clairement identifiées dans l'UI.
 */

import type { DeveloperProject, Neighborhood, Property } from '@/lib/types';

export function isDevCatalogEnabled(): boolean {
  if (process.env.VERCEL_ENV === 'production' || process.env.VERCEL_ENV === 'preview') return false;
  if (process.env.NODE_ENV !== 'development') return false;
  return process.env.TIVELA_DEV_CATALOG !== '0';
}

const GALLERY = {
  anfa: [
    { kind: 'photo' as const, src: '/media/editorial/villa-lumen.jpg', alt_fr: 'Façade claire — photo éditoriale', alt_en: 'Light facade — editorial photo', alt_ar: 'واجهة فاتحة — صورة تحريرية' },
    { kind: 'photo' as const, src: '/media/editorial/interior-luxe.webp', alt_fr: 'Séjour lumineux', alt_en: 'Bright living room', alt_ar: 'صالة مضيئة' },
    { kind: 'photo' as const, src: '/media/editorial/interior-kitchen-luxe.jpg', alt_fr: 'Cuisine ouverte', alt_en: 'Open kitchen', alt_ar: 'مطبخ مفتوح' }
  ],
  golf: [
    { kind: 'photo' as const, src: '/media/editorial/villa-horizon.webp', alt_fr: 'Villa et horizon', alt_en: 'Villa and horizon', alt_ar: 'فيلا وأفق' },
    { kind: 'photo' as const, src: '/media/editorial/villa-pool-white.jpg', alt_fr: 'Piscine', alt_en: 'Pool', alt_ar: 'مسبح' },
    { kind: 'photo' as const, src: '/media/editorial/interior-living-white.jpg', alt_fr: 'Séjour blanc', alt_en: 'White living room', alt_ar: 'صالة بيضاء' }
  ],
  creek: [
    { kind: 'photo' as const, src: '/media/editorial/dubai-aerial.webp', alt_fr: 'Vue aérienne — photo éditoriale', alt_en: 'Aerial view — editorial photo', alt_ar: 'منظر جوي — صورة تحريرية' },
    { kind: 'photo' as const, src: '/media/editorial/dubai-marina.jpg', alt_fr: 'Marina', alt_en: 'Marina', alt_ar: 'المارينا' },
    { kind: 'photo' as const, src: '/media/editorial/penthouse-suite.jpg', alt_fr: 'Suite', alt_en: 'Suite', alt_ar: 'جناح' }
  ],
  hills: [
    { kind: 'photo' as const, src: '/media/editorial/villa-pool-modern.jpg', alt_fr: 'Villa contemporaine', alt_en: 'Contemporary villa', alt_ar: 'فيلا معاصرة' },
    { kind: 'photo' as const, src: '/media/editorial/interior-open-plan.jpg', alt_fr: 'Plateau ouvert', alt_en: 'Open plan', alt_ar: 'مساحة مفتوحة' },
    { kind: 'photo' as const, src: '/media/editorial/villa-terrace-white.jpg', alt_fr: 'Terrasse', alt_en: 'Terrace', alt_ar: 'شرفة' }
  ]
};

export const DEV_NEIGHBORHOODS: Neighborhood[] = [
  {
    id: 'dev-n1',
    slug: 'anfa-prestige',
    city: 'casablanca',
    city_label_fr: 'Casablanca',
    city_label_en: 'Casablanca',
    city_label_ar: 'الدار البيضاء',
    country: 'MA',
    name_fr: 'Casa Anfa',
    name_en: 'Casa Anfa',
    name_ar: 'أنفا',
    avg_price: 24500,
    price_unit: 'mad_sqm',
    avg_yield: 4.3,
    highlights_fr: ['Quartier d’exemple'],
    highlights_en: ['Sample district'],
    highlights_ar: ['حي تجريبي'],
    description_fr: 'Fiche quartier d’exemple pour le développement local.',
    description_en: 'Sample district record for local development.',
    description_ar: 'سجل حي تجريبي للتطوير المحلي.',
    lat: 33.583,
    lng: -7.641
  },
  {
    id: 'dev-n2',
    slug: 'creek-harbour',
    city: 'dubai',
    city_label_fr: 'Dubaï',
    city_label_en: 'Dubai',
    city_label_ar: 'دبي',
    country: 'AE',
    name_fr: 'Dubai Creek Harbour',
    name_en: 'Dubai Creek Harbour',
    name_ar: 'خور دبي هاربر',
    avg_price: 22000,
    price_unit: 'aed_sqft',
    avg_yield: 6.1,
    highlights_fr: ['Quartier d’exemple'],
    highlights_en: ['Sample district'],
    highlights_ar: ['حي تجريبي'],
    description_fr: 'Fiche quartier d’exemple pour le développement local.',
    description_en: 'Sample district record for local development.',
    description_ar: 'سجل حي تجريبي للتطوير المحلي.',
    lat: 25.197,
    lng: 55.348
  },
  {
    id: 'dev-n3',
    slug: 'bouskoura-golf',
    city: 'casablanca',
    city_label_fr: 'Casablanca',
    city_label_en: 'Casablanca',
    city_label_ar: 'الدار البيضاء',
    country: 'MA',
    name_fr: 'Bouskoura Golf',
    name_en: 'Bouskoura Golf',
    name_ar: 'بوسكورة جولف',
    avg_price: 18000,
    price_unit: 'mad_sqm',
    avg_yield: 3.8,
    highlights_fr: ['Quartier d’exemple'],
    highlights_en: ['Sample district'],
    highlights_ar: ['حي تجريبي'],
    description_fr: 'Fiche quartier d’exemple pour le développement local.',
    description_en: 'Sample district record for local development.',
    description_ar: 'سجل حي تجريبي للتطوير المحلي.',
    lat: 33.449,
    lng: -7.65
  },
  {
    id: 'dev-n4',
    slug: 'dubai-hills',
    city: 'dubai',
    city_label_fr: 'Dubaï',
    city_label_en: 'Dubai',
    city_label_ar: 'دبي',
    country: 'AE',
    name_fr: 'Dubai Hills',
    name_en: 'Dubai Hills',
    name_ar: 'دبي هيلز',
    avg_price: 19000,
    price_unit: 'aed_sqft',
    avg_yield: 5.4,
    highlights_fr: ['Quartier d’exemple'],
    highlights_en: ['Sample district'],
    highlights_ar: ['حي تجريبي'],
    description_fr: 'Fiche quartier d’exemple pour le développement local.',
    description_en: 'Sample district record for local development.',
    description_ar: 'سجل حي تجريبي للتطوير المحلي.',
    lat: 25.112,
    lng: 55.248
  }
];

export const DEV_PROPERTIES: Property[] = [
  {
    id: 'dev-p1',
    slug: 'exemple-anfa-residence',
    developer_id: 'dev-d1',
    category: 'off_plan',
    status: 'off_plan',
    title_fr: 'Exemple — Résidence Anfa',
    title_en: 'Sample — Anfa Residence',
    title_ar: 'مثال — إقامة أنفا',
    description_fr: 'Fiche d’exemple pour le développement local. Prix, surfaces et calendrier indicatifs, jamais affichés en production.',
    description_en: 'Sample listing for local development. Prices, areas and calendar are indicative and never shown in production.',
    description_ar: 'بطاقة تجريبية للتطوير المحلي. الأسعار والمساحات والجدول إرشادية ولا تظهر في الإنتاج.',
    city: 'casablanca',
    neighborhood_slug: 'anfa-prestige',
    base_price: 4200000,
    currency: 'MAD',
    surface_min: 98,
    surface_max: 164,
    bedrooms_min: 2,
    bedrooms_max: 3,
    delivery: 'T4 2027',
    estimated_yield: 4.2,
    payment_plan: [
      { label_fr: 'Réservation', label_en: 'Booking', label_ar: 'الحجز', pct: 20 },
      { label_fr: 'Chantier', label_en: 'Construction', label_ar: 'البناء', pct: 50 },
      { label_fr: 'Livraison', label_en: 'Handover', label_ar: 'التسليم', pct: 30 }
    ],
    gallery: GALLERY.anfa,
    tags_fr: ['Exemple dev', 'Off-plan'],
    tags_en: ['Dev sample', 'Off-plan'],
    tags_ar: ['عينة تطوير', 'على الخارطة'],
    lat: 33.585,
    lng: -7.638,
    featured: true,
    is_demo: true
  },
  {
    id: 'dev-p2',
    slug: 'exemple-bouskoura-villa',
    developer_id: 'dev-d1',
    category: 'villa',
    status: 'ready',
    title_fr: 'Exemple — Villa Bouskoura',
    title_en: 'Sample — Bouskoura Villa',
    title_ar: 'مثال — فيلا بوسكورة',
    description_fr: 'Villa d’exemple pour tester filtres, carte et comparaison en développement.',
    description_en: 'Sample villa used to exercise filters, map and compare in development.',
    description_ar: 'فيلا تجريبية لاختبار المرشحات والخريطة والمقارنة أثناء التطوير.',
    city: 'casablanca',
    neighborhood_slug: 'bouskoura-golf',
    base_price: 8900000,
    currency: 'MAD',
    surface_min: 280,
    surface_max: 320,
    bedrooms_min: 4,
    bedrooms_max: 5,
    delivery: 'Disponible',
    estimated_yield: 3.8,
    payment_plan: [
      { label_fr: 'Signature', label_en: 'Signing', label_ar: 'التوقيع', pct: 100 }
    ],
    gallery: GALLERY.golf,
    tags_fr: ['Exemple dev', 'Villa'],
    tags_en: ['Dev sample', 'Villa'],
    tags_ar: ['عينة تطوير', 'فيلا'],
    lat: 33.449,
    lng: -7.65,
    featured: true,
    is_demo: true
  },
  {
    id: 'dev-p3',
    slug: 'exemple-creek-apartment',
    developer_id: 'dev-d2',
    category: 'off_plan',
    status: 'under_construction',
    title_fr: 'Exemple — Appartement Creek',
    title_en: 'Sample — Creek apartment',
    title_ar: 'مثال — شقة الخور',
    description_fr: 'Appartement d’exemple à Dubai Creek Harbour pour le catalogue de développement.',
    description_en: 'Sample Dubai Creek Harbour apartment for the development catalogue.',
    description_ar: 'شقة تجريبية في خور دبي هاربر لكتالوج التطوير.',
    city: 'dubai',
    neighborhood_slug: 'creek-harbour',
    base_price: 1850000,
    currency: 'AED',
    surface_min: 86,
    surface_max: 142,
    bedrooms_min: 1,
    bedrooms_max: 3,
    delivery: 'Q2 2028',
    estimated_yield: 6.0,
    payment_plan: [
      { label_fr: 'Réservation', label_en: 'Booking', label_ar: 'الحجز', pct: 10 },
      { label_fr: 'Chantier', label_en: 'Construction', label_ar: 'البناء', pct: 50 },
      { label_fr: 'Livraison', label_en: 'Handover', label_ar: 'التسليم', pct: 40 }
    ],
    gallery: GALLERY.creek,
    tags_fr: ['Exemple dev', 'Off-plan'],
    tags_en: ['Dev sample', 'Off-plan'],
    tags_ar: ['عينة تطوير', 'على الخارطة'],
    lat: 25.201,
    lng: 55.351,
    featured: true,
    is_demo: true
  },
  {
    id: 'dev-p4',
    slug: 'exemple-hills-villa',
    developer_id: 'dev-d2',
    category: 'villa',
    status: 'off_plan',
    title_fr: 'Exemple — Villa Dubai Hills',
    title_en: 'Sample — Dubai Hills villa',
    title_ar: 'مثال — فيلا دبي هيلز',
    description_fr: 'Villa d’exemple pour comparer un ticket Maroc et un ticket Émirats.',
    description_en: 'Sample villa to compare a Morocco ticket with a UAE ticket.',
    description_ar: 'فيلا تجريبية لمقارنة تذكرة المغرب بتذكرة الإمارات.',
    city: 'dubai',
    neighborhood_slug: 'dubai-hills',
    base_price: 6200000,
    currency: 'AED',
    surface_min: 340,
    surface_max: 410,
    bedrooms_min: 4,
    bedrooms_max: 5,
    delivery: 'Q4 2027',
    estimated_yield: 5.1,
    payment_plan: [
      { label_fr: 'Réservation', label_en: 'Booking', label_ar: 'الحجز', pct: 20 },
      { label_fr: 'Chantier', label_en: 'Construction', label_ar: 'البناء', pct: 40 },
      { label_fr: 'Livraison', label_en: 'Handover', label_ar: 'التسليم', pct: 40 }
    ],
    gallery: GALLERY.hills,
    tags_fr: ['Exemple dev', 'Villa'],
    tags_en: ['Dev sample', 'Villa'],
    tags_ar: ['عينة تطوير', 'فيلا'],
    lat: 25.112,
    lng: 55.248,
    featured: false,
    is_demo: true
  }
];

export const DEV_PROGRAMMES: DeveloperProject[] = [
  {
    id: 'dev-prog-1',
    developer_user_id: null,
    title: 'Exemple — Jardins d’Anfa',
    slug: 'exemple-jardins-anfa',
    city: 'Casablanca',
    zone: 'Casa Anfa',
    country: 'MA',
    units_total: 48,
    units_available: 19,
    price_from_mad: 4200000,
    price_from_aed: null,
    delivery_quarter: 'T4 2027',
    status: 'selling',
    created_at: '2026-12-01T00:00:00.000Z',
    is_demo: true,
    developer_name: 'Promoteur d’exemple (dev)',
    developer_slug: 'exemple-atlas',
    title_fr: 'Exemple — Jardins d’Anfa',
    title_en: 'Sample — Anfa Gardens',
    title_ar: 'مثال — حدائق أنفا',
    description_fr:
      'Programme d’exemple pour montrer la fiche promoteur : galerie, plan de paiement, jalons de chantier, typologies et plans. Données fictives, visibles uniquement en développement local.',
    description_en:
      'Sample programme showing the developer page: gallery, payment plan, construction milestones, unit types and floor plans. Fictional data, visible only in local development.',
    description_ar:
      'مشروع تجريبي لعرض صفحة المطوّر: المعرض وخطة الدفع ومراحل البناء والأنماط والمخططات. بيانات خيالية تظهر فقط في التطوير المحلي.',
    lat: 33.585,
    lng: -7.638,
    cover_src: '/media/editorial/villa-lumen.jpg',
    gallery: GALLERY.anfa.map(({ src, alt_fr, alt_en, alt_ar }) => ({ src, alt_fr, alt_en, alt_ar })),
    payment_plan: [
      { label_fr: 'À la réservation', label_en: 'On booking', label_ar: 'عند الحجز', pct: 20 },
      { label_fr: 'Avancement chantier', label_en: 'Construction milestones', label_ar: 'مراحل البناء', pct: 50 },
      { label_fr: 'À la livraison', label_en: 'On handover', label_ar: 'عند التسليم', pct: 30 }
    ],
    milestones: [
      { id: 'm1', label_fr: 'Permis et terrassement', label_en: 'Permit and earthworks', label_ar: 'الرخصة والحفر', date: '2026-03', done: true, progress_pct: 100 },
      { id: 'm2', label_fr: 'Gros œuvre', label_en: 'Structure', label_ar: 'الهيكل', date: '2026-11', done: true, progress_pct: 100 },
      { id: 'm3', label_fr: 'Façades et lots techniques', label_en: 'Facade and MEP', label_ar: 'الواجهات والكهروميكانيك', date: '2027-06', done: false, progress_pct: 35 },
      { id: 'm4', label_fr: 'Livraison', label_en: 'Handover', label_ar: 'التسليم', date: '2027-12', done: false, progress_pct: 0 }
    ],
    unit_types: [
      { id: 'u2', name_fr: '2 chambres', name_en: '2 bedrooms', name_ar: 'غرفتان', bedrooms: 2, surface_min: 98, surface_max: 118, price_from: 4200000, price_to: 5100000, currency: 'MAD', available: 8 },
      { id: 'u3', name_fr: '3 chambres', name_en: '3 bedrooms', name_ar: 'ثلاث غرف', bedrooms: 3, surface_min: 132, surface_max: 164, price_from: 5600000, price_to: 6900000, currency: 'MAD', available: 11 }
    ],
    floor_plans: [
      { id: 'fp2', src: '/media/plans/sample-2br.svg', label_fr: 'Plan 2 ch. — exemple', label_en: '2-bed plan — sample', label_ar: 'مخطط غرفتين — مثال', unit_type_id: 'u2' },
      { id: 'fp3', src: '/media/plans/sample-3br.svg', label_fr: 'Plan 3 ch. — exemple', label_en: '3-bed plan — sample', label_ar: 'مخطط ثلاث غرف — مثال', unit_type_id: 'u3' }
    ],
    amenities_fr: ['Conciergerie', 'Jardin', 'Parking'],
    amenities_en: ['Concierge', 'Garden', 'Parking'],
    amenities_ar: ['كونسيرج', 'حديقة', 'موقف'],
    progress_pct: 58,
    brochure_url: null,
    hero_video_url: null,
    currency: 'MAD'
  },
  {
    id: 'dev-prog-2',
    developer_user_id: null,
    title: 'Exemple — Creek Residences',
    slug: 'exemple-creek-residences',
    city: 'Dubai',
    zone: 'Dubai Creek Harbour',
    country: 'AE',
    units_total: 120,
    units_available: 44,
    price_from_mad: null,
    price_from_aed: 1850000,
    delivery_quarter: 'Q2 2028',
    status: 'launching',
    created_at: '2026-12-10T00:00:00.000Z',
    is_demo: true,
    developer_name: 'Promoteur d’exemple (dev)',
    developer_slug: 'exemple-meridian',
    title_fr: 'Exemple — Creek Residences',
    title_en: 'Sample — Creek Residences',
    title_ar: 'مثال — كريك ريزيدنسز',
    description_fr:
      'Lancement d’exemple côté Émirats : ticket d’entrée, plan 10/50/40, carte réelle et appel brochure. Aucune de ces fiches n’est publiée en production.',
    description_en:
      'Sample UAE launch: entry ticket, 10/50/40 plan, real map and brochure CTA. None of these records are published in production.',
    description_ar:
      'إطلاق تجريبي في الإمارات: سعر الدخول وخطة 10/50/40 وخريطة حقيقية وطلب الكتيّب. لا تُنشر هذه البطاقات في الإنتاج.',
    lat: 25.201,
    lng: 55.351,
    cover_src: '/media/editorial/dubai-marina.jpg',
    gallery: GALLERY.creek.map(({ src, alt_fr, alt_en, alt_ar }) => ({ src, alt_fr, alt_en, alt_ar })),
    payment_plan: [
      { label_fr: 'À la réservation', label_en: 'On booking', label_ar: 'عند الحجز', pct: 10 },
      { label_fr: 'Pendant la construction', label_en: 'During construction', label_ar: 'أثناء البناء', pct: 50 },
      { label_fr: 'À la livraison', label_en: 'On handover', label_ar: 'عند التسليم', pct: 40 }
    ],
    milestones: [
      { id: 'c1', label_fr: 'Lancement commercial', label_en: 'Sales launch', label_ar: 'الإطلاق التجاري', date: '2026-12', done: true, progress_pct: 100 },
      { id: 'c2', label_fr: 'Fondations', label_en: 'Foundations', label_ar: 'الأساسات', date: '2027-04', done: false, progress_pct: 10 },
      { id: 'c3', label_fr: 'Livraison', label_en: 'Handover', label_ar: 'التسليم', date: '2028-06', done: false, progress_pct: 0 }
    ],
    unit_types: [
      { id: 'a1', name_fr: '1 chambre', name_en: '1 bedroom', name_ar: 'غرفة واحدة', bedrooms: 1, surface_min: 72, surface_max: 86, price_from: 1850000, price_to: 2200000, currency: 'AED', available: 18 },
      { id: 'a2', name_fr: '2 chambres', name_en: '2 bedrooms', name_ar: 'غرفتان', bedrooms: 2, surface_min: 108, surface_max: 142, price_from: 2650000, price_to: 3400000, currency: 'AED', available: 26 }
    ],
    floor_plans: [
      { id: 'cfp2', src: '/media/plans/sample-2br.svg', label_fr: 'Plan 2 ch. — exemple', label_en: '2-bed plan — sample', label_ar: 'مخطط غرفتين — مثال', unit_type_id: 'a2' }
    ],
    amenities_fr: ['Front de creek', 'Piscine', 'Salle fitness'],
    amenities_en: ['Creek front', 'Pool', 'Fitness room'],
    amenities_ar: ['واجهة الخور', 'مسبح', 'قاعة لياقة'],
    progress_pct: 12,
    brochure_url: null,
    hero_video_url: null,
    currency: 'AED'
  }
];
