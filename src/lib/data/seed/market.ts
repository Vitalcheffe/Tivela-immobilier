import type { MarketSnapshot } from '../../types';

// Indicateurs marché — valeurs indicatives structurées autour des référentiels publics
// DLD / Dubai Pulse (Dubaï) et Bank Al-Maghrib – ANCFCC IPAI (Maroc).
// À actualiser via la table `market_snapshots`.
export const marketSnapshots: MarketSnapshot[] = [
  {
    id: 'm1',
    city: 'dubai',
    country: 'AE',
    indicator_fr: 'Prix moyen résidentiel (transactions)',
    indicator_en: 'Average residential price (transactions)',
    indicator_ar: 'متوسط السعر السكني (المعاملات)',
    value: 1431,
    unit: 'AED / sqft',
    period: '2025',
    source: 'DLD — Dubai Land Department'
  },
  {
    id: 'm2',
    city: 'dubai',
    country: 'AE',
    indicator_fr: 'Transactions immobilières enregistrées',
    indicator_en: 'Registered real estate transactions',
    indicator_ar: 'المعاملات العقارية المسجلة',
    value: 226000,
    unit: 'transactions / an',
    period: '2024',
    source: 'DLD — Dubai Land Department'
  },
  {
    id: 'm3',
    city: 'dubai',
    country: 'AE',
    indicator_fr: 'Part de l’off-plan dans les ventes',
    indicator_en: 'Off-plan share of sales',
    indicator_ar: 'حصة العقارات قيد الإنشاء من المبيعات',
    value: 59,
    unit: '%',
    period: '2025',
    source: 'DLD — Dubai Pulse'
  },
  {
    id: 'm4',
    city: 'dubai',
    country: 'AE',
    indicator_fr: 'Rendement locatif brut moyen',
    indicator_en: 'Average gross rental yield',
    indicator_ar: 'متوسط العائد الإيجاري الإجمالي',
    value: 6.1,
    unit: '%',
    period: '2025',
    source: 'DLD — Dubai Pulse'
  },
  {
    id: 'm5',
    city: 'dubai',
    country: 'AE',
    indicator_fr: 'Golden Visa (résidence 10 ans)',
    indicator_en: 'Golden Visa (10-year residency)',
    indicator_ar: 'التأشيرة الذهبية (إقامة 10 سنوات)',
    value: 2000000,
    unit: 'AED — seuil d’investissement',
    period: '2025',
    source: 'UAE Government'
  },
  {
    id: 'm6',
    city: 'casablanca',
    country: 'MA',
    indicator_fr: 'Prix prime au m² (neuf, quartiers A)',
    indicator_en: 'Prime price per m² (new, A-grade districts)',
    indicator_ar: 'السعر الفاخر للمتر المربع (جديد، أحياء من الدرجة A)',
    value: 21000,
    unit: 'MAD / m²',
    period: '2025',
    source: 'BAM–ANCFCC (IPAI) — indicatif'
  },
  {
    id: 'm7',
    city: 'casablanca',
    country: 'MA',
    indicator_fr: 'Rendement locatif brut (zones prime)',
    indicator_en: 'Gross rental yield (prime areas)',
    indicator_ar: 'العائد الإيجاري الإجمالي (المناطق الفاخرة)',
    value: 4.8,
    unit: '%',
    period: '2025',
    source: 'Estimations Tivela sur base IPAI — indicatif'
  },
  {
    id: 'm8',
    city: 'casablanca',
    country: 'MA',
    indicator_fr: 'Indice IPAI des prix des actifs immobiliers',
    indicator_en: 'IPAI asset price index growth',
    indicator_ar: 'نمو مؤشر IPAI لأسعار الأصول العقارية',
    value: 3.1,
    unit: '% / an',
    period: '2025',
    source: 'Bank Al-Maghrib — ANCFCC'
  },
  {
    id: 'm9',
    city: 'casablanca',
    country: 'MA',
    indicator_fr: 'Financement MRE (admissible)',
    indicator_en: 'MRE financing (eligible)',
    indicator_ar: 'التمويل لمغاربة العالم (المؤهل)',
    value: 70,
    unit: '% de l’acte',
    period: '2025',
    source: 'Banques marocaines — standard marché'
  },
  {
    id: 'm10',
    city: 'marrakech',
    country: 'MA',
    indicator_fr: 'Prix prime au m² (Palmeraie / Hivernage)',
    indicator_en: 'Prime price per m² (Palmeraie / Hivernage)',
    indicator_ar: 'السعر الفاخر للمتر المربع (النخيل / إفرنان)',
    value: 26000,
    unit: 'MAD / m²',
    period: '2025',
    source: 'Estimations Tivela sur base IPAI — indicatif'
  },
  {
    id: 'm11',
    city: 'tanger',
    country: 'MA',
    indicator_fr: 'Prix prime au m² (baie de Tanger)',
    indicator_en: 'Prime price per m² (Tangier bay)',
    indicator_ar: 'السعر الفاخر للمتر المربع (خليج طنجة)',
    value: 18500,
    unit: 'MAD / m²',
    period: '2025',
    source: 'Estimations Tivela sur base IPAI — indicatif'
  }
];
