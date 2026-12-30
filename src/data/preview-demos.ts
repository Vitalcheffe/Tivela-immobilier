/**
 * Salles de démo « Cheval de Troie » — CONTENU DE DÉMO INTENTIONNEL.
 * Ces artefacts alimentent UNIQUEMENT les salles privées token-gated /preview/[slug]
 * (noindex), présentées comme démonstrations de ce que Tivela déploierait pour
 * un promoteur. Ils n'apparaissent jamais dans le catalogue public.
 */

import type { Property, TrojanDemo } from '@/lib/types';

export const previewDemos: TrojanDemo[] = [
  {
    id: 't1',
    slug: 'atlas-horizon',
    token: 'TIVELA-AH-2026',
    developer_name: 'Atlas Horizon Development',
    developer_role: 'Direction commerciale — Programmes Casablanca & Bouskoura',
    project_name: 'Résidence Anfa Céleste',
    accent_color: '#B89B5E',
    property_slug: 'anfa-celeste',
    headline_fr: 'Ce que Tivela déploierait autour de « Résidence Anfa Céleste »',
    headline_en: 'What Tivela would deploy around “Anfa Céleste Residence”',
    headline_ar: 'ما ستنشره Tivela حول «إقامة أنفا سيليست»',
    is_demo: true
  },
  {
    id: 't2',
    slug: 'meridian-gulf',
    token: 'TIVELA-MG-2026',
    developer_name: 'Meridian Gulf Properties',
    developer_role: 'Board — Dubai Creek Harbour & Business Bay',
    project_name: 'Creek Rise — Peak Towers',
    accent_color: '#8FA6A0',
    property_slug: 'creek-rise-peak',
    headline_fr: 'Ce que Tivela déploierait autour de « Creek Rise — Peak Towers »',
    headline_en: 'What Tivela would deploy around “Creek Rise — Peak Towers”',
    headline_ar: 'ما ستنشره Tivela حول «كريك رايز — أبراج بيك»',
    is_demo: true
  }
];

/** Biens de démonstration portés par les salles (jamais exposés au public). */
export const previewDemoProperties: Property[] = [
  {
    id: 'p1',
    slug: 'anfa-celeste',
    developer_id: 'd1',
    category: 'off_plan',
    status: 'off_plan',
    title_fr: 'Résidence Anfa Céleste',
    title_en: 'Anfa Céleste Residence',
    title_ar: 'إقامة أنفا سيليست',
    description_fr:
      'Résidence de 48 appartements traversants signée par un atelier d’architecture casablancais : béton chaud, travertin, jardins suspendus et conciergerie permanente. Les grandes surfaces orientées plein sud surplombent le golf urbain.',
    description_en:
      'A 48-unit residence of through-apartments designed by a Casablanca architecture studio: warm concrete, travertine, hanging gardens and permanent concierge. The large south-facing surfaces overlook the urban golf.',
    description_ar:
      'مجمع من 48 شقة متقاطعة صممها مكتب معماري من الدار البيضاء: خرسانة دافئة وحجر ترافرتين وحدائق معلقة وخدمة كونسيرج دائمة. الواجهات الكبرى الجنوبية تطل على ملعب الغولف الحضري.',
    city: 'casablanca',
    neighborhood_slug: 'anfa-prestige',
    base_price: 4900000,
    currency: 'MAD',
    surface_min: 118,
    surface_max: 165,
    bedrooms_min: 3,
    bedrooms_max: 4,
    delivery: 'T4 2027',
    estimated_yield: 4.3,
    payment_plan: [
      { label_fr: 'À la réservation', label_en: 'On reservation', label_ar: 'عند الحجز', pct: 20 },
      { label_fr: 'Avancement construction', label_en: 'Construction milestones', label_ar: 'مراحل البناء', pct: 50 },
      { label_fr: 'À la livraison', label_en: 'On handover', label_ar: 'عند التسليم', pct: 30 }
    ],
    gallery: [
      { kind: 'photo', src: '/media/editorial/villa-lumen.jpg', alt_fr: 'Perspective architecturale — façade travertin', alt_en: 'Architectural perspective — travertine facade', alt_ar: 'منظور معماري — واجهة ترافرتين' },
      { kind: 'photo', src: '/media/editorial/interior-luxe.jpg', alt_fr: 'Salon double hauteur, lumière sud', alt_en: 'Double-height living, southern light', alt_ar: 'صالة بارتفاع مزدوج، ضوء جنوبي' },
      { kind: 'photo', src: '/media/editorial/villa-horizon.jpg', alt_fr: 'Jardins suspendus sur le golf', alt_en: 'Hanging gardens over the golf', alt_ar: 'حدائق معلقة فوق الغولف' },
      { kind: 'photo', src: '/media/editorial/interior-lounge.jpg', alt_fr: 'Piscine et solarium', alt_en: 'Pool and solarium', alt_ar: 'المسبح والسولاريوم' }
    ],
    tags_fr: ['Conciergerie', 'Vue golf', 'Traversant', 'Jardins suspendus'],
    tags_en: ['Concierge', 'Golf view', 'Through-unit', 'Hanging gardens'],
    tags_ar: ['كونسيرج', 'إطلالة على الغولف', 'شقة متقاطعة', 'حدائق معلقة'],
    lat: 33.585,
    lng: -7.638,
    featured: true,
    is_demo: true
  },
  {
    id: 'p12',
    slug: 'creek-rise-peak',
    developer_id: 'd4',
    category: 'off_plan',
    status: 'off_plan',
    title_fr: 'Creek Rise — Peak Towers',
    title_en: 'Creek Rise — Peak Towers',
    title_ar: 'كريك رايز — أبراج بيك',
    description_fr:
      'Le pari d’appréciation de Tivela à Dubaï : tours résidentielles du futur centre-ville, plan 60/40, et la réserve aux flamants pour seul voisin. Structure des prix encore à 30% sous Downtown.',
    description_en:
      'Tivela’s appreciation play in Dubai: residential towers of the future downtown, 60/40 plan, and the flamingo reserve as the only neighbor. Pricing still 30% below Downtown.',
    description_ar:
      'رهان Tivela على ارتفاع القيمة في دبي: أبراج سكنية في وسط المدينة المستقبلي، خطة 60/40، ومحمية الفلامنغو كجار وحيد. الأسعار لا تزال أقل بـ30% من وسط المدينة.',
    city: 'dubai',
    neighborhood_slug: 'creek-harbour',
    base_price: 2150000,
    currency: 'AED',
    surface_min: 88,
    surface_max: 152,
    bedrooms_min: 1,
    bedrooms_max: 3,
    delivery: '2028',
    estimated_yield: 5.9,
    payment_plan: [
      { label_fr: 'À la réservation', label_en: 'On reservation', label_ar: 'عند الحجز', pct: 10 },
      { label_fr: 'Pendant la construction', label_en: 'During construction', label_ar: 'خلال البناء', pct: 50 },
      { label_fr: 'À la livraison', label_en: 'On handover', label_ar: 'عند التسليم', pct: 40 }
    ],
    gallery: [
      { kind: 'photo', src: '/media/editorial/dubai-skyline.jpg', alt_fr: 'Tours sur le Creek', alt_en: 'Towers over the Creek', alt_ar: 'أبراج فوق الخور' },
      { kind: 'photo', src: '/media/editorial/villa-glass-dusk.jpg', alt_fr: 'Réserve des flamants', alt_en: 'Flamingo reserve', alt_ar: 'محمية الفلامنغو' },
      { kind: 'photo', src: '/media/editorial/dubai-aerial.jpg', alt_fr: 'Vue aérienne de Dubaï', alt_en: 'Aerial view of Dubai', alt_ar: 'منظر جوي لدبي' },
      { kind: 'photo', src: '/media/editorial/interior-kitchen-oak.jpg', alt_fr: 'Boardwalk du canal', alt_en: 'Canal boardwalk', alt_ar: 'ممر القناة' }
    ],
    tags_fr: ['Plan 60/40', 'Plus-value', 'Nouveau centre', 'Nature'],
    tags_en: ['60/40 plan', 'Appreciation', 'New downtown', 'Nature'],
    tags_ar: ['خطة 60/40', 'ارتفاع القيمة', 'وسط جديد', 'طبيعة'],
    lat: 25.208,
    lng: 55.352,
    featured: false,
    is_demo: true
  }
];
