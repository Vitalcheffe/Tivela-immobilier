import {
  computeNotaryFees,
  dubaiTrusteeFee,
  GOLDEN_VISA_AED
} from '@/components/simulator/calc';

export const DUBAI_TITLE_DEED_AED = 250;

export const RECEIPT_SOURCES = {
  moroccoRegistration: 'https://tax.gov.ma/wps/portal/DGI/Vos-impots-procedures/Droits-d_enregistrement',
  moroccoLandRegistry: 'https://www.ancfcc.gov.ma/media/3895/tarifs-fr.pdf',
  dubaiTransfer: 'https://dubailand.gov.ae/en/eservices/property-sale-registration/',
  goldenVisa: 'https://icp.gov.ae/en/'
} as const;

export type ReceiptLine = {
  id: string;
  amount: number;
  official: boolean;
};

export type MoroccoReceipt = {
  price: number;
  lines: ReceiptLine[];
  fees: number;
  total: number;
};

export type DubaiReceipt = {
  price: number;
  lines: ReceiptLine[];
  fees: number;
  total: number;
  goldenVisaGap: number;
  goldenVisaProgress: number;
};

export function moroccoReceipt(priceMad: number): MoroccoReceipt {
  const fees = computeNotaryFees(priceMad);
  const lines: ReceiptLine[] = [
    { id: 'registration', amount: fees.registration, official: true },
    { id: 'conservation', amount: fees.conservation, official: true },
    { id: 'honoraires', amount: fees.honorairesTtc, official: false },
    { id: 'certificat', amount: fees.certificat, official: false },
    { id: 'timbres', amount: fees.timbresDebours, official: false }
  ];
  return {
    price: fees.priceMad,
    lines,
    fees: fees.totalFees,
    total: fees.totalAcquisition
  };
}

export function dubaiReceipt(priceAed: number): DubaiReceipt {
  const price = Math.max(0, priceAed);
  const transfer = price * 0.04;
  const title = price > 0 ? DUBAI_TITLE_DEED_AED : 0;
  const trustee = dubaiTrusteeFee(price);
  const lines: ReceiptLine[] = [
    { id: 'transfer', amount: transfer, official: true },
    { id: 'title', amount: title, official: true },
    { id: 'trustee', amount: trustee, official: false }
  ];
  const feeTotal = transfer + title + trustee;
  return {
    price,
    lines,
    fees: feeTotal,
    total: price + feeTotal,
    goldenVisaGap: Math.max(0, GOLDEN_VISA_AED - price),
    goldenVisaProgress: price <= 0 ? 0 : Math.min(1, price / GOLDEN_VISA_AED)
  };
}

export function sourceLooksGeneric(source: string | null | undefined): boolean {
  if (!source) return true;
  return /BAM-ANCFCC IPAI \/ DLD/i.test(source);
}
