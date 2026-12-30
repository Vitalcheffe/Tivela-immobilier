import type { DevLocale, PaymentPlanId, PriceBand } from '@/data/developments';

export const HUB_COPY = {
  fr: {
    metaTitle: 'Programmes off-plan et neufs — Tivela Immobilier',
    metaDescription:
      'Huit programmes phares au Maroc et à Dubaï : golf, océan, Palmeraie, Dubai Hills, Palm Jumeirah, Creek Harbour et Business Bay. Plans de paiement, rendements et Golden Visa.',
    eyebrow: 'Off-plan & neuf',
    title: 'Programmes d’exception, de Casablanca à Dubaï.',
    intro:
      'Une sélection éditoriale de huit développements : résidences golf, villas closes, front de mer atlantique, Palmeraie, et les master-plans de Dubaï. Prix, rendements et échéanciers indicatifs.',
    demo: 'Programmes de démonstration — photographies architecturales réelles, chiffres indicatifs.',
    market: 'Marché',
    allMarkets: 'Tous',
    morocco: 'Maroc',
    dubai: 'Dubaï',
    payment: 'Plan de paiement',
    allPlans: 'Tous les plans',
    goldenVisa: 'Golden Visa',
    allVisa: 'Tous',
    visaOnly: 'Éligible ≥ 2 M AED',
    price: 'Prix de départ',
    allPrices: 'Tous budgets',
    under5: 'Moins de 5 M MAD',
    mid: '5 à 10 M MAD',
    over10: 'Plus de 10 M MAD',
    reset: 'Réinitialiser',
    results: 'programmes',
    empty: 'Aucun programme ne correspond à ces filtres.',
    from: 'À partir de',
    yield: 'Rendement net',
    delivery: 'Livraison',
    psm: 'Prix / m²',
    vsMedian: 'vs médiane quartier',
    units: 'unités dispo.',
    open: 'Voir le programme',
    planMonthly: '1 % mensuel'
  },
  en: {
    metaTitle: 'Off-plan and new developments — Tivela Immobilier',
    metaDescription:
      'Eight flagship programmes in Morocco and Dubai: golf, ocean, Palmeraie, Dubai Hills, Palm Jumeirah, Creek Harbour and Business Bay. Payment plans, yields and Golden Visa.',
    eyebrow: 'Off-plan & new-build',
    title: 'Flagship developments, from Casablanca to Dubai.',
    intro:
      'An editorial selection of eight developments: golf residences, gated villas, Atlantic oceanfront, Palmeraie, and Dubai’s master-plans. Prices, yields and schedules are indicative.',
    demo: 'Demonstration programmes — real architectural photography, indicative figures.',
    market: 'Market',
    allMarkets: 'All',
    morocco: 'Morocco',
    dubai: 'Dubai',
    payment: 'Payment plan',
    allPlans: 'All plans',
    goldenVisa: 'Golden Visa',
    allVisa: 'All',
    visaOnly: 'Eligible ≥ 2M AED',
    price: 'Starting price',
    allPrices: 'Any budget',
    under5: 'Under 5M MAD',
    mid: '5 to 10M MAD',
    over10: 'Over 10M MAD',
    reset: 'Reset',
    results: 'programmes',
    empty: 'No programme matches these filters.',
    from: 'From',
    yield: 'Net yield',
    delivery: 'Handover',
    psm: 'Price / m²',
    vsMedian: 'vs neighbourhood median',
    units: 'units left',
    open: 'View programme',
    planMonthly: '1% monthly'
  },
  ar: {
    metaTitle: 'مشاريع على الخارطة وجديدة — تيڤيلا العقارية',
    metaDescription:
      'ثمانية مشاريع رائدة في المغرب ودبي: الغولف والمحيط والنخيل ودبي هيلز ونخيل جميرا وخور دبي والخليج التجاري. خطط الدفع والعوائد والتأشيرة الذهبية.',
    eyebrow: 'على الخارطة وجديد',
    title: 'مشاريع استثنائية، من الدار البيضاء إلى دبي.',
    intro:
      'اختيار تحريري من ثمانية مشاريع: إقامات الغولف والفلل المسوّرة والواجهة الأطلسية والنخيل ومخططات دبي. الأسعار والعوائد والجداول استرشادية.',
    demo: 'مشاريع عرض — صور معمارية حقيقية وأرقام استرشادية.',
    market: 'السوق',
    allMarkets: 'الكل',
    morocco: 'المغرب',
    dubai: 'دبي',
    payment: 'خطة الدفع',
    allPlans: 'كل الخطط',
    goldenVisa: 'التأشيرة الذهبية',
    allVisa: 'الكل',
    visaOnly: 'مؤهل ≥ 2 مليون درهم',
    price: 'سعر البداية',
    allPrices: 'كل الميزانيات',
    under5: 'أقل من 5 ملايين درهم مغربي',
    mid: 'من 5 إلى 10 ملايين',
    over10: 'أكثر من 10 ملايين',
    reset: 'إعادة الضبط',
    results: 'مشاريع',
    empty: 'لا يوجد مشروع يطابق هذه المرشحات.',
    from: 'ابتداءً من',
    yield: 'العائد الصافي',
    delivery: 'التسليم',
    psm: 'السعر / م²',
    vsMedian: 'مقابل وسيط الحي',
    units: 'وحدات متاحة',
    open: 'عرض المشروع',
    planMonthly: '1٪ شهرياً'
  }
} as const;

export const DETAIL_COPY = {
  fr: {
    back: 'Tous les programmes',
    developer: 'Promoteur',
    delivery: 'Livraison',
    plan: 'Plan de paiement',
    yield: 'Rendement net projeté',
    surface: 'Surfaces',
    from: 'À partir de',
    visa: 'Golden Visa',
    visaYes: 'Éligible (≥ 2 M AED)',
    visaNo: 'Hors seuil Dubaï',
    psm: 'Prix / m² d’entrée',
    median: 'Médiane quartier',
    availability: 'Disponibilités',
    type: 'Typologie',
    stock: 'Stock',
    amenities: 'Prestations',
    gallery: 'Galerie architecturale',
    metrics: 'Indicateurs d’investissement',
    calculator: 'Calculateur d’échéancier',
    brochure: 'Brochure et plans',
    missing: 'Programme introuvable',
    missingBody: 'Ce développement n’est pas dans la sélection Tivela.',
    crumbs: 'Programmes',
    demo: 'Fiche de démonstration — prix, rendements et disponibilités indicatifs.',
    planMonthly: '1 % mensuel'
  },
  en: {
    back: 'All programmes',
    developer: 'Developer',
    delivery: 'Handover',
    plan: 'Payment plan',
    yield: 'Projected net yield',
    surface: 'Surfaces',
    from: 'From',
    visa: 'Golden Visa',
    visaYes: 'Eligible (≥ 2M AED)',
    visaNo: 'Below Dubai threshold',
    psm: 'Entry price / m²',
    median: 'Neighbourhood median',
    availability: 'Availability',
    type: 'Type',
    stock: 'Stock',
    amenities: 'Amenities',
    gallery: 'Architectural gallery',
    metrics: 'Investment metrics',
    calculator: 'Payment-plan calculator',
    brochure: 'Brochure and floorplans',
    missing: 'Programme not found',
    missingBody: 'This development is not in the Tivela selection.',
    crumbs: 'Programmes',
    demo: 'Demonstration listing — prices, yields and availability are indicative.',
    planMonthly: '1% monthly'
  },
  ar: {
    back: 'كل المشاريع',
    developer: 'المطوّر',
    delivery: 'التسليم',
    plan: 'خطة الدفع',
    yield: 'العائد الصافي المتوقع',
    surface: 'المساحات',
    from: 'ابتداءً من',
    visa: 'التأشيرة الذهبية',
    visaYes: 'مؤهل (≥ 2 مليون درهم)',
    visaNo: 'دون عتبة دبي',
    psm: 'سعر الدخول / م²',
    median: 'وسيط الحي',
    availability: 'التوفر',
    type: 'النمط',
    stock: 'المخزون',
    amenities: 'المرافق',
    gallery: 'المعرض المعماري',
    metrics: 'مؤشرات الاستثمار',
    calculator: 'حاسبة خطة الدفع',
    brochure: 'الكتيّب والمخططات',
    missing: 'المشروع غير موجود',
    missingBody: 'هذا المشروع ليس ضمن اختيار تيڤيلا.',
    crumbs: 'المشاريع',
    demo: 'بطاقة عرض — الأسعار والعوائد والتوفر استرشادية.',
    planMonthly: '1٪ شهرياً'
  }
} as const;

export const CALC_COPY = {
  fr: {
    title: 'Échéancier interactif',
    intro: 'Choisissez le prix de l’unité et le plan. L’acompte, les appels de fonds et le solde à la livraison se recalculent immédiatement.',
    price: 'Prix de l’unité',
    plan: 'Plan',
    deposit: 'Acompte de réservation',
    booking: 'Réservation',
    construction: 'Jalons de construction',
    handover: 'Solde à la livraison',
    fees: 'Frais d’acquisition',
    morocco: 'Maroc 6,6 %',
    dubai: 'Dubaï DLD 4 %',
    allInMa: 'Ticket Maroc frais inclus',
    allInAe: 'Ticket Dubaï DLD inclus',
    note: 'Simulation indicative. Les pourcentages contractuels figurent dans le SPA du promoteur.'
  },
  en: {
    title: 'Interactive schedule',
    intro: 'Pick the unit price and plan. Booking deposit, construction calls and handover balance update instantly.',
    price: 'Unit price',
    plan: 'Plan',
    deposit: 'Booking deposit',
    booking: 'Booking',
    construction: 'Construction milestones',
    handover: 'Handover balance',
    fees: 'Acquisition fees',
    morocco: 'Morocco 6.6%',
    dubai: 'Dubai DLD 4%',
    allInMa: 'Morocco ticket incl. fees',
    allInAe: 'Dubai ticket incl. DLD',
    note: 'Indicative simulation. Contractual percentages sit in the developer SPA.'
  },
  ar: {
    title: 'جدول تفاعلي',
    intro: 'اختر سعر الوحدة والخطة. يتحدّث عربون الحجز ودفعات البناء ورصيد التسليم فوراً.',
    price: 'سعر الوحدة',
    plan: 'الخطة',
    deposit: 'عربون الحجز',
    booking: 'الحجز',
    construction: 'مراحل البناء',
    handover: 'رصيد التسليم',
    fees: 'رسوم الاقتناء',
    morocco: 'المغرب 6.6٪',
    dubai: 'دبي دائرة الأراضي 4٪',
    allInMa: 'تذكرة المغرب شاملة الرسوم',
    allInAe: 'تذكرة دبي شاملة رسوم الدائرة',
    note: 'محاكاة استرشادية. النسب التعاقدية واردة في عقد المطوّر.'
  }
} as const;

export const LEAD_COPY = {
  fr: {
    title: 'Brochure et plans d’étage',
    intro: 'Laissez vos coordonnées : un conseiller Tivela envoie la brochure, les plans et la grille de disponibilités.',
    name: 'Nom',
    whatsapp: 'WhatsApp',
    email: 'Email',
    budget: 'Budget',
    budgetPlaceholder: 'Ex. 5 M MAD ou 2 M AED',
    submit: 'Recevoir la brochure',
    sending: 'Envoi…',
    success: 'Demande enregistrée. Un conseiller vous contacte pour la brochure et les plans.',
    error: 'Envoi impossible pour le moment. Réessayez ou écrivez-nous sur WhatsApp.',
    privacy: 'Vos coordonnées servent uniquement à cette demande de brochure off-plan.'
  },
  en: {
    title: 'Brochure and floorplans',
    intro: 'Leave your details: a Tivela advisor sends the brochure, floorplans and availability grid.',
    name: 'Name',
    whatsapp: 'WhatsApp',
    email: 'Email',
    budget: 'Budget',
    budgetPlaceholder: 'E.g. 5M MAD or 2M AED',
    submit: 'Get the brochure',
    sending: 'Sending…',
    success: 'Request saved. An advisor will contact you with the brochure and floorplans.',
    error: 'Unable to send right now. Try again or message us on WhatsApp.',
    privacy: 'Your details are used only for this off-plan brochure request.'
  },
  ar: {
    title: 'الكتيّب ومخططات الطوابق',
    intro: 'اتركوا بياناتكم: يرسل مستشار تيڤيلا الكتيّب والمخططات وجدول التوفر.',
    name: 'الاسم',
    whatsapp: 'واتساب',
    email: 'البريد',
    budget: 'الميزانية',
    budgetPlaceholder: 'مثال: 5 ملايين درهم مغربي أو 2 مليون درهم',
    submit: 'استلام الكتيّب',
    sending: 'جارٍ الإرسال…',
    success: 'تم تسجيل الطلب. سيتواصل معكم مستشار لإرسال الكتيّب والمخططات.',
    error: 'تعذّر الإرسال حالياً. أعيدوا المحاولة أو راسلونا عبر واتساب.',
    privacy: 'تُستخدم بياناتكم فقط لطلب كتيّب المشروع على الخارطة.'
  }
} as const;

export function planLabel(locale: DevLocale, plan: PaymentPlanId): string {
  if (plan === '1pct_monthly') return HUB_COPY[locale].planMonthly;
  return plan;
}

export function priceBandLabel(locale: DevLocale, band: PriceBand): string {
  const t = HUB_COPY[locale];
  if (band === 'under_5m') return t.under5;
  if (band === '5_10m') return t.mid;
  if (band === 'over_10m') return t.over10;
  return t.allPrices;
}
