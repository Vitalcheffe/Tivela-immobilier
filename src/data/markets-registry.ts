/**
 * Tivela Market Registry — one typed config entry per country.
 *
 * Adding a market is a data change: append a `MarketConfig` with hubs,
 * GPS bounds, acquisition fees, tax model and optional residency thresholds.
 * UI surfaces read `getActiveMarkets()`; inactive rows stay typed and ready.
 *
 * Zone medians for live markets are resolved from `morocco-zones.ts` and
 * `uae-zones.ts` via `zoneCatalog`. Expansion markets keep `zoneCatalog: null`
 * until a dedicated aggregate file is plugged in.
 */

export type MarketLocale = 'fr' | 'en' | 'ar';

export interface LocalizedText {
  fr: string;
  en: string;
  ar: string;
}

/** ISO 3166-1 alpha-2, lowercase. Open string so any country can be added. */
export type MarketCode = string;

export type MarketStatus = 'active' | 'comingSoon' | 'expansionReady';

export type ZoneCatalogId = 'morocco' | 'uae';

export type DataCertificationKind = 'observedAsking' | 'officialRegistry' | 'pending';

export interface GpsBounds {
  south: number;
  west: number;
  north: number;
  east: number;
}

export interface MarketHub {
  slug: string;
  name: LocalizedText;
  lat: number;
  lng: number;
  /** Zone-file city slug when it differs from the hub slug (e.g. Bouskoura → casablanca). */
  zoneCity?: string;
}

export interface TransferFeeRule {
  id: string;
  label: LocalizedText;
  /** Working buyer-side rate used in all-in cost (decimal). */
  rate: number;
  minRate?: number;
  maxRate?: number;
  /** Hub slugs this rule applies to. Empty / omitted = whole market. */
  hubSlugs?: string[];
}

export interface TaxBracket {
  upTo: number;
  rate: number;
}

export type PersonalRentalTaxModel =
  | {
      kind: 'none';
      rate: 0;
      notes: LocalizedText;
    }
  | {
      kind: 'progressive';
      /** Share of gross rent excluded before brackets (e.g. 0.4 forfait). */
      abatementRate: number;
      brackets: TaxBracket[];
      notes: LocalizedText;
    }
  | {
      kind: 'flat';
      rate: number;
      notes: LocalizedText;
    };

export interface ResidencyThreshold {
  id: string;
  label: LocalizedText;
  amount: number;
  currency: string;
}

export interface MarketConfig {
  id: MarketCode;
  iso: string;
  name: LocalizedText;
  active: boolean;
  status: MarketStatus;
  currency: string;
  localeDefault: MarketLocale;
  hubs: MarketHub[];
  gpsBounds: GpsBounds;
  acquisition: {
    defaultFeeRate: number;
    rules: TransferFeeRule[];
  };
  tax: {
    personalRentalIncome: PersonalRentalTaxModel;
  };
  residency?: ResidencyThreshold[];
  operatingCostRate: number;
  defaultMortgageRate: number;
  defaultAppreciationRate: number;
  dataCertification: {
    kind: DataCertificationKind;
    label: LocalizedText;
  };
  zoneCatalog: ZoneCatalogId | null;
}

const MA_RENTAL_BRACKETS: TaxBracket[] = [
  { upTo: 40_000, rate: 0 },
  { upTo: 60_000, rate: 0.1 },
  { upTo: 80_000, rate: 0.2 },
  { upTo: 100_000, rate: 0.3 },
  { upTo: 180_000, rate: 0.34 },
  { upTo: Number.POSITIVE_INFINITY, rate: 0.37 }
];

export const MARKET_REGISTRY: MarketConfig[] = [
  {
    id: 'ma',
    iso: 'MA',
    name: { fr: 'Maroc', en: 'Morocco', ar: 'المغرب' },
    active: true,
    status: 'active',
    currency: 'MAD',
    localeDefault: 'fr',
    hubs: [
      {
        slug: 'casablanca',
        name: { fr: 'Casablanca', en: 'Casablanca', ar: 'الدار البيضاء' },
        lat: 33.5731,
        lng: -7.5898
      },
      {
        slug: 'bouskoura',
        name: { fr: 'Bouskoura', en: 'Bouskoura', ar: 'بوسكورة' },
        lat: 33.449,
        lng: -7.652,
        zoneCity: 'casablanca'
      },
      {
        slug: 'marrakech',
        name: { fr: 'Marrakech', en: 'Marrakesh', ar: 'مراكش' },
        lat: 31.6295,
        lng: -7.9811
      },
      {
        slug: 'rabat',
        name: { fr: 'Rabat', en: 'Rabat', ar: 'الرباط' },
        lat: 34.0209,
        lng: -6.8416
      },
      {
        slug: 'tanger',
        name: { fr: 'Tanger', en: 'Tangier', ar: 'طنجة' },
        lat: 35.7595,
        lng: -5.834
      },
      {
        slug: 'agadir',
        name: { fr: 'Agadir', en: 'Agadir', ar: 'أكادير' },
        lat: 30.4278,
        lng: -9.5981
      }
    ],
    gpsBounds: { south: 27.66, west: -13.23, north: 35.93, east: -0.99 },
    acquisition: {
      defaultFeeRate: 0.066,
      rules: [
        {
          id: 'ma-notary-cf',
          label: {
            fr: 'Notaire & conservation foncière',
            en: 'Notary & land registry',
            ar: 'الموثق والمحافظة العقارية'
          },
          rate: 0.066
        }
      ]
    },
    tax: {
      personalRentalIncome: {
        kind: 'progressive',
        abatementRate: 0.4,
        brackets: MA_RENTAL_BRACKETS,
        notes: {
          fr: 'Revenus fonciers : abattement forfaitaire 40 %, puis barème IR progressif. Lecture indicative.',
          en: 'Rental income: 40% standard deduction, then progressive income-tax brackets. Indicative reading.',
          ar: 'المداخيل العقارية: خصم جزافي 40٪ ثم جدول ضريبة الدخل التصاعدي. قراءة إرشادية.'
        }
      }
    },
    operatingCostRate: 0.22,
    defaultMortgageRate: 0.047,
    defaultAppreciationRate: 0.025,
    dataCertification: {
      kind: 'observedAsking',
      label: {
        fr: 'Prix affichés observés',
        en: 'Observed asking prices',
        ar: 'أسعار معروضة مرصودة'
      }
    },
    zoneCatalog: 'morocco'
  },
  {
    id: 'ae',
    iso: 'AE',
    name: { fr: 'Émirats Arabes Unis', en: 'United Arab Emirates', ar: 'الإمارات العربية المتحدة' },
    active: true,
    status: 'active',
    currency: 'AED',
    localeDefault: 'en',
    hubs: [
      {
        slug: 'dubai',
        name: { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' },
        lat: 25.2048,
        lng: 55.2708
      },
      {
        slug: 'abu-dhabi',
        name: { fr: 'Abu Dhabi', en: 'Abu Dhabi', ar: 'أبوظبي' },
        lat: 24.4539,
        lng: 54.3773
      },
      {
        slug: 'ras-al-khaimah',
        name: { fr: 'Ras Al Khaimah', en: 'Ras Al Khaimah', ar: 'رأس الخيمة' },
        lat: 25.7895,
        lng: 55.9432
      },
      {
        slug: 'sharjah',
        name: { fr: 'Charjah', en: 'Sharjah', ar: 'الشارقة' },
        lat: 25.3463,
        lng: 55.4209
      },
      {
        slug: 'ajman',
        name: { fr: 'Ajman', en: 'Ajman', ar: 'عجمان' },
        lat: 25.4052,
        lng: 55.5136
      },
      {
        slug: 'umm-al-quwain',
        name: { fr: 'Umm Al Quwain', en: 'Umm Al Quwain', ar: 'أم القيوين' },
        lat: 25.5647,
        lng: 55.5552
      },
      {
        slug: 'fujairah',
        name: { fr: 'Fujaïrah', en: 'Fujairah', ar: 'الفجيرة' },
        lat: 25.1288,
        lng: 56.3265
      }
    ],
    gpsBounds: { south: 22.63, west: 51.58, north: 26.08, east: 56.38 },
    acquisition: {
      defaultFeeRate: 0.04,
      rules: [
        {
          id: 'ae-dld',
          label: {
            fr: 'Dubai Land Department',
            en: 'Dubai Land Department',
            ar: 'دائرة الأراضي والأملاك في دبي'
          },
          rate: 0.04,
          hubSlugs: ['dubai']
        },
        {
          id: 'ae-adm',
          label: {
            fr: 'Abu Dhabi Municipality',
            en: 'Abu Dhabi Municipality',
            ar: 'بلدية أبوظبي'
          },
          rate: 0.02,
          hubSlugs: ['abu-dhabi']
        },
        {
          id: 'ae-rak',
          label: {
            fr: 'Ras Al Khaimah (barème 2–4 %)',
            en: 'Ras Al Khaimah (2–4% schedule)',
            ar: 'رأس الخيمة (جدول 2–4٪)'
          },
          rate: 0.02,
          minRate: 0.02,
          maxRate: 0.04,
          hubSlugs: ['ras-al-khaimah']
        },
        {
          id: 'ae-sharjah',
          label: {
            fr: 'Charjah (barème 2–4 %)',
            en: 'Sharjah (2–4% schedule)',
            ar: 'الشارقة (جدول 2–4٪)'
          },
          rate: 0.02,
          minRate: 0.02,
          maxRate: 0.04,
          hubSlugs: ['sharjah']
        }
      ]
    },
    tax: {
      personalRentalIncome: {
        kind: 'none',
        rate: 0,
        notes: {
          fr: 'Aucun impôt personnel sur les revenus locatifs des personnes physiques.',
          en: 'No personal income tax on individual rental income.',
          ar: 'لا ضريبة شخصية على دخل الإيجار للأفراد.'
        }
      }
    },
    residency: [
      {
        id: 'golden-visa',
        label: {
          fr: 'Golden Visa (seuil immobilier)',
          en: 'Golden Visa (property threshold)',
          ar: 'الإقامة الذهبية (الحد العقاري)'
        },
        amount: 2_000_000,
        currency: 'AED'
      }
    ],
    operatingCostRate: 0.16,
    defaultMortgageRate: 0.0425,
    defaultAppreciationRate: 0.035,
    dataCertification: {
      kind: 'officialRegistry',
      label: {
        fr: 'Référentiel marché & barèmes DLD/ADM',
        en: 'Market reference & DLD/ADM fee schedules',
        ar: 'مرجع السوق وجداول رسوم دائرة الأراضي وبلدية أبوظبي'
      }
    },
    zoneCatalog: 'uae'
  },
  {
    id: 'fr',
    iso: 'FR',
    name: { fr: 'France', en: 'France', ar: 'فرنسا' },
    active: false,
    status: 'comingSoon',
    currency: 'EUR',
    localeDefault: 'fr',
    hubs: [
      {
        slug: 'nice',
        name: { fr: 'Nice', en: 'Nice', ar: 'نيس' },
        lat: 43.7102,
        lng: 7.262
      },
      {
        slug: 'cannes',
        name: { fr: 'Cannes', en: 'Cannes', ar: 'كان' },
        lat: 43.5528,
        lng: 7.0174
      },
      {
        slug: 'antibes',
        name: { fr: "Côte d'Azur — Antibes", en: "Côte d'Azur — Antibes", ar: 'كوت دازور — أنتيب' },
        lat: 43.5804,
        lng: 7.1251
      }
    ],
    gpsBounds: { south: 43.2, west: 6.6, north: 43.85, east: 7.55 },
    acquisition: {
      defaultFeeRate: 0.075,
      rules: [
        {
          id: 'fr-dmto',
          label: {
            fr: 'Droits de mutation (indicatif)',
            en: 'Transfer duties (indicative)',
            ar: 'رسوم نقل الملكية (إرشادي)'
          },
          rate: 0.075
        }
      ]
    },
    tax: {
      personalRentalIncome: {
        kind: 'flat',
        rate: 0.3,
        notes: {
          fr: 'Modèle d’expansion — fiscalité locative à calibrer à l’activation.',
          en: 'Expansion model — rental tax to be calibrated on activation.',
          ar: 'نموذج توسّع — تُعاير ضريبة الإيجار عند التفعيل.'
        }
      }
    },
    operatingCostRate: 0.2,
    defaultMortgageRate: 0.036,
    defaultAppreciationRate: 0.02,
    dataCertification: {
      kind: 'pending',
      label: {
        fr: 'Référentiel en préparation',
        en: 'Reference dataset in preparation',
        ar: 'المرجع قيد الإعداد'
      }
    },
    zoneCatalog: null
  },
  {
    id: 'es',
    iso: 'ES',
    name: { fr: 'Espagne', en: 'Spain', ar: 'إسبانيا' },
    active: false,
    status: 'expansionReady',
    currency: 'EUR',
    localeDefault: 'en',
    hubs: [
      {
        slug: 'marbella',
        name: { fr: 'Marbella', en: 'Marbella', ar: 'ماربيا' },
        lat: 36.5101,
        lng: -4.8824
      },
      {
        slug: 'malaga',
        name: { fr: 'Malaga', en: 'Malaga', ar: 'مالقة' },
        lat: 36.7213,
        lng: -4.4214
      }
    ],
    gpsBounds: { south: 36.4, west: -5.15, north: 36.85, east: -4.3 },
    acquisition: {
      defaultFeeRate: 0.1,
      rules: [
        {
          id: 'es-itp',
          label: {
            fr: 'ITP / frais d’acquisition (indicatif)',
            en: 'Transfer tax / acquisition costs (indicative)',
            ar: 'ضريبة النقل / تكاليف الاقتناء (إرشادي)'
          },
          rate: 0.1
        }
      ]
    },
    tax: {
      personalRentalIncome: {
        kind: 'flat',
        rate: 0.24,
        notes: {
          fr: 'Modèle d’expansion — IRNR / IRPF à calibrer à l’activation.',
          en: 'Expansion model — non-resident / resident tax to be calibrated on activation.',
          ar: 'نموذج توسّع — تُعاير الضريبة عند التفعيل.'
        }
      }
    },
    operatingCostRate: 0.18,
    defaultMortgageRate: 0.034,
    defaultAppreciationRate: 0.025,
    dataCertification: {
      kind: 'pending',
      label: {
        fr: 'Référentiel en préparation',
        en: 'Reference dataset in preparation',
        ar: 'المرجع قيد الإعداد'
      }
    },
    zoneCatalog: null
  },
  {
    id: 'uk',
    iso: 'GB',
    name: { fr: 'Royaume-Uni', en: 'United Kingdom', ar: 'المملكة المتحدة' },
    active: false,
    status: 'expansionReady',
    currency: 'GBP',
    localeDefault: 'en',
    hubs: [
      {
        slug: 'london',
        name: { fr: 'Londres', en: 'London', ar: 'لندن' },
        lat: 51.5074,
        lng: -0.1278
      }
    ],
    gpsBounds: { south: 51.28, west: -0.51, north: 51.69, east: 0.33 },
    acquisition: {
      defaultFeeRate: 0.05,
      rules: [
        {
          id: 'uk-sdlt',
          label: {
            fr: 'Stamp Duty (indicatif, hors surcharge)',
            en: 'Stamp Duty (indicative, excl. surcharge)',
            ar: 'ضريبة الدمغة (إرشادي، دون الرسوم الإضافية)'
          },
          rate: 0.05
        }
      ]
    },
    tax: {
      personalRentalIncome: {
        kind: 'flat',
        rate: 0.2,
        notes: {
          fr: 'Modèle d’expansion — income tax locatif à calibrer à l’activation.',
          en: 'Expansion model — rental income tax to be calibrated on activation.',
          ar: 'نموذج توسّع — تُعاير ضريبة الإيجار عند التفعيل.'
        }
      }
    },
    operatingCostRate: 0.18,
    defaultMortgageRate: 0.045,
    defaultAppreciationRate: 0.02,
    dataCertification: {
      kind: 'pending',
      label: {
        fr: 'Référentiel en préparation',
        en: 'Reference dataset in preparation',
        ar: 'المرجع قيد الإعداد'
      }
    },
    zoneCatalog: null
  }
];

export function listMarkets(): MarketConfig[] {
  return MARKET_REGISTRY;
}

export function getMarket(code: string): MarketConfig | undefined {
  const id = code.trim().toLowerCase();
  return MARKET_REGISTRY.find((market) => market.id === id || market.iso.toLowerCase() === id);
}

export function getActiveMarkets(): MarketConfig[] {
  return MARKET_REGISTRY.filter((market) => market.active && market.status === 'active');
}

export function getExpansionMarkets(): MarketConfig[] {
  return MARKET_REGISTRY.filter((market) => !market.active);
}

export function getMarketHub(market: MarketConfig, hubSlug: string): MarketHub | undefined {
  return market.hubs.find((hub) => hub.slug === hubSlug);
}

export interface TransferFeeQuote {
  rule: TransferFeeRule;
  rate: number;
  minRate: number;
  maxRate: number;
}

export function resolveTransferFee(market: MarketConfig, hubSlug: string): TransferFeeQuote {
  const matched =
    market.acquisition.rules.find((rule) => rule.hubSlugs?.includes(hubSlug)) ??
    market.acquisition.rules.find((rule) => !rule.hubSlugs || rule.hubSlugs.length === 0) ??
    market.acquisition.rules[0];

  const rate = matched?.rate ?? market.acquisition.defaultFeeRate;
  return {
    rule: matched ?? {
      id: `${market.id}-default`,
      label: market.name,
      rate
    },
    rate,
    minRate: matched?.minRate ?? rate,
    maxRate: matched?.maxRate ?? rate
  };
}

export function residencyThreshold(market: MarketConfig, id = 'golden-visa'): ResidencyThreshold | undefined {
  return market.residency?.find((item) => item.id === id) ?? market.residency?.[0];
}

export function marketName(market: MarketConfig, locale: MarketLocale): string {
  return market.name[locale];
}

export function hubName(hub: MarketHub, locale: MarketLocale): string {
  return hub.name[locale];
}

export function certificationLabel(market: MarketConfig, locale: MarketLocale): string {
  return market.dataCertification.label[locale];
}

/** Progressive tax on taxable rental income after optional abatement. Amounts in market currency. */
export function computePersonalRentalTax(market: MarketConfig, grossAnnualRent: number): number {
  const model = market.tax.personalRentalIncome;
  const gross = Math.max(0, grossAnnualRent);
  if (model.kind === 'none' || gross <= 0) return 0;
  if (model.kind === 'flat') return gross * model.rate;

  const taxable = gross * (1 - model.abatementRate);
  let remaining = taxable;
  let previousCap = 0;
  let tax = 0;
  for (const bracket of model.brackets) {
    const span = Math.min(remaining, bracket.upTo - previousCap);
    if (span <= 0) break;
    tax += span * bracket.rate;
    remaining -= span;
    previousCap = bracket.upTo;
    if (remaining <= 0) break;
  }
  return tax;
}
