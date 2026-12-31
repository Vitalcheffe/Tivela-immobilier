import { computeNotaryFees, computeUaeFees, type UaeEmirate } from '@/components/simulator/calc';
import { FEE_SOURCES, publishedTransferRate, type EmirateId } from '@/lib/fees/acquisition';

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

function simulatorEmirate(place: string): UaeEmirate {
  if (place === 'abu-dhabi') return 'abudhabi';
  if (place === 'ras-al-khaimah') return 'rak';
  return 'dubai';
}

export function uaeAcquisitionQuote(place: string, priceAed: number): AcquisitionQuote {
  const emirate = (place || 'dubai') as EmirateId;
  const published = publishedTransferRate(emirate === 'dubai' || emirate === 'abu-dhabi' ? emirate : 'dubai');
  const fees = computeUaeFees(simulatorEmirate(place), priceAed);
  const transferSource = place === 'abu-dhabi' ? FEE_SOURCES.abuDhabiTransfer : FEE_SOURCES.dubaiTransfer;
  const lines: FeeLine[] = [
    {
      id: 'transfer',
      label: {
        fr: place === 'abu-dhabi' ? 'Enregistrement ADM' : 'Transfert DLD',
        en: place === 'abu-dhabi' ? 'ADM registration' : 'DLD transfer',
        ar: place === 'abu-dhabi' ? 'تسجيل بلدية أبوظبي' : 'نقل دائرة الأراضي'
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
  const headlineBase = computeUaeFees(simulatorEmirate(place), UAE_REFERENCE_PRICE_AED);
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
          : place === 'abu-dhabi'
            ? 'Abu Dhabi : 2 % d’enregistrement ADM. Indicatif.'
            : 'Dubaï : 4 % DLD plus trustee. Indicatif.',
      en:
        published == null
          ? 'No single official schedule is published here for this emirate. The simulator stays editable.'
          : place === 'abu-dhabi'
            ? 'Abu Dhabi: 2% ADM registration. Indicative.'
            : 'Dubai: 4% DLD plus trustee. Indicative.',
      ar:
        published == null
          ? 'لا يُنشر هنا جدول رسمي موحّد لهذه الإمارة. يبقى المحاكي قابلاً للتعديل.'
          : place === 'abu-dhabi'
            ? 'أبوظبي: 2٪ تسجيل بلدي. استرشادي.'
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
