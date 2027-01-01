import { computeNotaryFees, computeUaeFees } from '@/components/simulator/calc';
import { FEE_SOURCES, publishedTransferRate, type EmirateId } from '@/lib/fees/acquisition';
import { emirateBuyerRatePct, emirateReceipt } from '@/lib/fees/emirates';

export const MOROCCO_REFERENCE_PRICE_MAD = 1_000_000;
export const UAE_REFERENCE_PRICE_AED = 1_000_000;

export interface FeeLine {
  id: string;
  label: { fr: string; en: string; ar: string };
  amount: number;
  source: string;
}

export interface AcquisitionQuote {
  jurisdiction: 'MA' | 'AE';
  place: string;
  price: number;
  currency: 'MAD' | 'AED';
  lines: FeeLine[];
  totalFees: number;
  totalAcquisition: number;
  effectiveRatePct: number;
  headlineRatePct: number;
  sourceNote: { fr: string; en: string; ar: string };
}

function roundPct(rate: number): number {
  return Math.round(rate * 1000) / 10;
}

export function moroccoAcquisitionQuote(priceMad: number): AcquisitionQuote {
  const fees = computeNotaryFees(priceMad);
  return {
    jurisdiction: 'MA',
    place: 'morocco',
    price: fees.priceMad,
    currency: 'MAD',
    lines: [
      {
        id: 'registration',
        label: { fr: 'Droits d’enregistrement', en: 'Registration duty', ar: 'رسوم التسجيل' },
        amount: fees.registration,
        source: FEE_SOURCES.moroccoRegistration
      },
      {
        id: 'conservation',
        label: { fr: 'Conservation foncière ANCFCC', en: 'ANCFCC land registry', ar: 'المحافظة العقارية' },
        amount: fees.conservation,
        source: FEE_SOURCES.moroccoLandRegistry
      },
      {
        id: 'notary',
        label: { fr: 'Honoraires notaire TTC', en: 'Notary fees incl. VAT', ar: 'أتعاب الموثق مع الضريبة' },
        amount: fees.honorairesTtc,
        source: 'Barème notarial Tivela, indicatif. Le notaire établit le décompte définitif.'
      },
      {
        id: 'certificate',
        label: { fr: 'Certificat de propriété', en: 'Ownership certificate', ar: 'شهادة الملكية' },
        amount: fees.certificat,
        source: 'ANCFCC — certificat de propriété, montant forfaitaire indicatif.'
      },
      {
        id: 'stamps',
        label: { fr: 'Timbres et débours', en: 'Stamps and disbursements', ar: 'الطوابع والمصاريف' },
        amount: fees.timbresDebours,
        source: 'Enveloppe Tivela indicative, hors commission d’agence et hors crédit.'
      }
    ],
    totalFees: fees.totalFees,
    totalAcquisition: fees.totalAcquisition,
    effectiveRatePct: roundPct(fees.effectiveRate),
    headlineRatePct: roundPct(computeNotaryFees(MOROCCO_REFERENCE_PRICE_MAD).effectiveRate),
    sourceNote: {
      fr: 'Barème Maroc : 4 % d’enregistrement, 1,5 % ANCFCC, honoraires notariaux, TVA et débours. Taux effectif calculé sur le prix saisi. Indicatif.',
      en: 'Morocco schedule: 4% registration, 1.5% ANCFCC, notary fees, VAT and disbursements. Effective rate computed on the entered price. Indicative.',
      ar: 'جدول المغرب: 4٪ تسجيل، 1.5٪ محافظة عقارية، أتعاب الموثق والضريبة والمصاريف. النسبة الفعلية تُحسب على الثمن المدخل. استرشادي.'
    }
  };
}

export function uaeAcquisitionQuote(place: string, priceAed: number): AcquisitionQuote {
  const emirate = (place || 'dubai') as EmirateId;
  const local = emirateReceipt(emirate, priceAed);
  if (local) {
    const rate = emirateBuyerRatePct(emirate) ?? 0;
    return {
      jurisdiction: 'AE',
      place: emirate,
      price: local.price,
      currency: 'AED',
      lines: local.lines.map((line) => ({
        id: line.id,
        label: { fr: line.label.fr, en: line.label.en, ar: line.label.en },
        amount: line.amount,
        source: `${line.source} ${line.dated}`
      })),
      totalFees: local.fees,
      totalAcquisition: local.total,
      effectiveRatePct: local.price > 0 ? roundPct(local.fees / local.price) : 0,
      headlineRatePct: rate,
      sourceNote: { fr: local.note.fr, en: local.note.en, ar: local.note.en }
    };
  }
  if (emirate !== 'dubai') {
    return {
      jurisdiction: 'AE',
      place: emirate,
      price: Math.max(0, priceAed),
      currency: 'AED',
      lines: [],
      totalFees: 0,
      totalAcquisition: Math.max(0, priceAed),
      effectiveRatePct: 0,
      headlineRatePct: 0,
      sourceNote: {
        fr: 'Aucun barème d’enregistrement sourcé n’est publié ici pour cet émirat. Le reçu Dubaï n’est pas substitué.',
        en: 'No sourced registration schedule is published here for this emirate. Dubai’s receipt is not substituted.',
        ar: 'No sourced registration schedule is published here for this emirate. Dubai’s receipt is not substituted.'
      }
    };
  }
  const published = publishedTransferRate('dubai');
  const fees = computeUaeFees('dubai', priceAed);
  const transferSource = FEE_SOURCES.dubaiTransfer;
  const lines: FeeLine[] = [
    {
      id: 'transfer',
      label: {
        fr: 'Transfert DLD',
        en: 'DLD transfer',
        ar: 'نقل دائرة الأراضي'
      },
      amount: fees.transferFee,
      source: transferSource
    }
  ];
  if (fees.trusteeFee > 0) {
    lines.push({
      id: 'trustee',
      label: { fr: 'Frais de trustee', en: 'Trustee fee', ar: 'رسوم الأمين' },
      amount: fees.trusteeFee,
      source: 'Lecture Tivela des frais de trustee Dubaï : 4 200 AED, 2 100 AED sous 500 000 AED. Indicatif.'
    });
  }
  const headlineBase = computeUaeFees('dubai', UAE_REFERENCE_PRICE_AED);
  return {
    jurisdiction: 'AE',
    place,
    price: fees.priceAed,
    currency: 'AED',
    lines,
    totalFees: fees.totalFees,
    totalAcquisition: fees.totalAcquisition,
    effectiveRatePct: fees.priceAed > 0 ? roundPct(fees.totalFees / fees.priceAed) : 0,
    headlineRatePct: roundPct(headlineBase.totalFees / UAE_REFERENCE_PRICE_AED),
    sourceNote: {
      fr:
        published == null
          ? 'Aucun barème officiel unique n’est publié ici pour cet émirat. Le simulateur reste éditable.'
          : 'Dubaï : 4 % DLD plus trustee. Indicatif.',
      en:
        published == null
          ? 'No single official schedule is published here for this emirate. The simulator stays editable.'
          : 'Dubai: 4% DLD plus trustee. Indicative.',
      ar:
        published == null
          ? 'لا يُنشر هنا جدول رسمي موحّد لهذه الإمارة. يبقى المحاكي قابلاً للتعديل.'
          : 'دبي: 4٪ دائرة الأراضي مع رسوم الأمين. استرشادي.'
    }
  };
}

export function acquisitionQuote(country: string, place: string, price: number): AcquisitionQuote {
  return country === 'AE' ? uaeAcquisitionQuote(place, price) : moroccoAcquisitionQuote(price);
}

export function headlineAcquisitionRatePct(country: string, place: string): number {
  return acquisitionQuote(country, place, country === 'AE' ? UAE_REFERENCE_PRICE_AED : MOROCCO_REFERENCE_PRICE_MAD).headlineRatePct;
}

export function headlineAcquisitionRate(country: string, place: string): number {
  return headlineAcquisitionRatePct(country, place) / 100;
}
