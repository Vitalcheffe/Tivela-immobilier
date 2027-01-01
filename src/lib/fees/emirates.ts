export type ReceiptEmirate =
  | 'abu-dhabi'
  | 'sharjah'
  | 'ajman'
  | 'umm-al-quwain'
  | 'ras-al-khaimah'
  | 'fujairah';

export interface EmirateFeeLine {
  id: string;
  label: { fr: string; en: string };
  amount: number;
  source: string;
  dated: string;
}

export interface EmirateReceipt {
  emirate: ReceiptEmirate;
  price: number;
  lines: EmirateFeeLine[];
  fees: number;
  total: number;
  note: { fr: string; en: string };
  source: string;
  dated: string;
  href: string;
}

const CHECKED = 'Checked 2027-01-01';

const SOURCED: Record<
  Exclude<ReceiptEmirate, 'umm-al-quwain' | 'fujairah'>,
  {
    source: string;
    dated: string;
    href: string;
    note: { fr: string; en: string };
    lines: (price: number) => EmirateFeeLine[];
  }
> = {
  'abu-dhabi': {
    source: 'DARI / Department of Municipalities and Transport: real estate registration fees 2% of the contract value.',
    dated: CHECKED,
    href: 'https://services.dari.ae/consumer-services/registration-of-sale-and-purchase-of-land-and-real-estate/',
    note: {
      fr: 'Abu Dhabi : 2 % d’enregistrement ADM sur la valeur du contrat. Ce n’est pas le barème DLD de Dubaï. Indicatif.',
      en: 'Abu Dhabi: 2% ADM registration on the contract value. This is not Dubai’s DLD schedule. Indicative.'
    },
    lines: (price) => [
      {
        id: 'adm',
        label: { fr: 'Enregistrement ADM 2 %', en: 'ADM registration 2%' },
        amount: price * 0.02,
        source: 'DARI / Department of Municipalities and Transport, 2% of the contract value.',
        dated: CHECKED
      }
    ]
  },
  sharjah: {
    source:
      'Sharjah Executive Council Decision No. 39 of 2015, fee table: buyer 2% if UAE or GCC national, 4% otherwise, plus AED 500 title deed. Seller 1% is not included in the buyer receipt.',
    dated: 'Decision dated 2015-11-10; table checked 2027-01-01',
    href: 'https://og.shj.ae/TashView.aspx?I=1752301',
    note: {
      fr: 'Charjah : le reçu retient 4 % acheteur hors EAU/CCG, plus 500 AED de titre. Un acheteur EAU/CCG paie 2 %. Le 1 % vendeur n’est pas inclus. Indicatif.',
      en: 'Sharjah: the receipt uses the 4% buyer fee for a buyer who is not a UAE or GCC national, plus AED 500 for the title deed. A UAE or GCC buyer pays 2%. The seller’s 1% is not included. Indicative.'
    },
    lines: (price) => [
      {
        id: 'srerd',
        label: { fr: 'Enregistrement SRERD 4 % acheteur hors EAU/CCG', en: 'SRERD buyer registration 4%, non-UAE/GCC' },
        amount: price * 0.04,
        source: 'Sharjah Executive Council Decision No. 39 of 2015.',
        dated: '2015-11-10'
      },
      {
        id: 'title',
        label: { fr: 'Titre de propriété', en: 'Title deed' },
        amount: price > 0 ? 500 : 0,
        source: 'Sharjah Executive Council Decision No. 39 of 2015, AED 500 title deed.',
        dated: '2015-11-10'
      }
    ]
  },
  ajman: {
    source:
      'Department of Digital Ajman, remote sale registration: expatriate buyer 3% of sale value, minimum AED 3,000, plus AED 350 title deed. UAE/GCC buyer 2%, minimum AED 2,500. Land ownership fees for expatriates are area-based and are not included.',
    dated: CHECKED,
    href: 'https://www.ajman.ae/en/servicecatalog/services/4181',
    note: {
      fr: 'Ajman : le reçu retient 3 % pour un acheteur expatrié, minimum 3 000 AED, plus 350 AED de titre. Un acheteur EAU/CCG paie 2 %, minimum 2 500 AED. Les frais de temlik foncier, calculés à la surface, ne sont pas inclus. Indicatif.',
      en: 'Ajman: the receipt uses 3% for an expatriate buyer, minimum AED 3,000, plus AED 350 for the title deed. A UAE or GCC buyer pays 2%, minimum AED 2,500. Area-based land ownership fees are not included. Indicative.'
    },
    lines: (price) => [
      {
        id: 'ajman-sale',
        label: { fr: 'Enregistrement expatrié 3 %, minimum 3 000 AED', en: 'Expatriate registration 3%, minimum AED 3,000' },
        amount: price > 0 ? Math.max(price * 0.03, 3000) : 0,
        source: 'Department of Digital Ajman, remote property sale registration.',
        dated: CHECKED
      },
      {
        id: 'title',
        label: { fr: 'Titre de propriété', en: 'Title deed' },
        amount: price > 0 ? 350 : 0,
        source: 'Department of Digital Ajman, AED 350 title deed.',
        dated: CHECKED
      }
    ]
  },
  'ras-al-khaimah': {
    source:
      'Ras Al Khaimah Municipality, real estate sale contract: buyer 2% of market value, plan issuance AED 200, title deed AED 200. Seller 2% is not included in the buyer receipt.',
    dated: CHECKED,
    href: 'https://sanad.mun.rak.ae/docs/en/services-card-arabic-temp-28',
    note: {
      fr: 'Ras Al Khaimah : 2 % acheteur sur la valeur de marché, plus 200 AED de plan et 200 AED de titre. Le 2 % vendeur n’est pas inclus. Indicatif.',
      en: 'Ras Al Khaimah: 2% buyer fee on market value, plus AED 200 plan issuance and AED 200 title deed. The seller’s 2% is not included. Indicative.'
    },
    lines: (price) => [
      {
        id: 'rak-buyer',
        label: { fr: 'Enregistrement acheteur 2 %', en: 'Buyer registration 2%' },
        amount: price * 0.02,
        source: 'Ras Al Khaimah Municipality sale-contract service card.',
        dated: CHECKED
      },
      {
        id: 'plan',
        label: { fr: 'Émission du plan', en: 'Plan issuance' },
        amount: price > 0 ? 200 : 0,
        source: 'Ras Al Khaimah Municipality, AED 200 plan issuance.',
        dated: CHECKED
      },
      {
        id: 'title',
        label: { fr: 'Titre de propriété', en: 'Title deed' },
        amount: price > 0 ? 200 : 0,
        source: 'Ras Al Khaimah Municipality, AED 200 title deed.',
        dated: CHECKED
      }
    ]
  }
};

export function isReceiptEmirate(value: string): value is ReceiptEmirate {
  return (
    value === 'abu-dhabi' ||
    value === 'sharjah' ||
    value === 'ajman' ||
    value === 'umm-al-quwain' ||
    value === 'ras-al-khaimah' ||
    value === 'fujairah'
  );
}

export function emirateReceipt(emirate: string, priceAed: number): EmirateReceipt | null {
  if (emirate !== 'abu-dhabi' && emirate !== 'sharjah' && emirate !== 'ajman' && emirate !== 'ras-al-khaimah') {
    return null;
  }
  const schedule = SOURCED[emirate];
  const price = Math.max(0, priceAed);
  const lines = schedule.lines(price);
  const fees = lines.reduce((sum, line) => sum + line.amount, 0);
  return {
    emirate,
    price,
    lines,
    fees,
    total: price + fees,
    note: schedule.note,
    source: schedule.source,
    dated: schedule.dated,
    href: schedule.href
  };
}

export function emirateBuyerRatePct(emirate: string): number | null {
  if (emirate === 'abu-dhabi' || emirate === 'ras-al-khaimah') return 2;
  if (emirate === 'ajman') return 3;
  if (emirate === 'sharjah') return 4;
  return null;
}
