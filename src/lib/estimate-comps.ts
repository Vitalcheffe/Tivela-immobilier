import type { ZoneMedian } from '@/lib/data';
import { computeSmartEstimate, type SmartEstimateInput, type SmartEstimateResult } from './smart-estimate';

export interface ListingComp {
  slug: string;
  city: string;
  neighborhood_slug: string | null;
  category: string;
  base_price: number;
  currency: string;
  surface_min: number;
  surface_max: number;
}

export interface HonestEstimate extends SmartEstimateResult {
  listingSample: number;
  listingMedianPerSqm: number | null;
  dataNote: { fr: string; en: string; ar: string };
  insufficientListings: boolean;
}

function perSqm(comp: ListingComp): number | null {
  const surface = comp.surface_max || comp.surface_min;
  if (!surface || surface <= 0 || !comp.base_price) return null;
  return comp.base_price / surface;
}

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

export function blendEstimate(
  input: SmartEstimateInput,
  zone: ZoneMedian,
  listings: ListingComp[]
): HonestEstimate {
  const base = computeSmartEstimate(input, zone);
  const local = listings.filter((item) => {
    if (item.city !== input.city) return false;
    if (input.zone && item.neighborhood_slug && item.neighborhood_slug !== input.zone) return false;
    return item.currency === zone.currency;
  });
  const values = local.map(perSqm).filter((value): value is number => value != null && value > 0);
  const listingMedian = median(values);
  const insufficientListings = values.length < 3;
  const zoneThin = (zone.sampleCount ?? 0) < 8;

  let mid = base.mid;
  let pricePerSqm = base.pricePerSqm;
  if (!insufficientListings && listingMedian) {
    const blended = Math.round(listingMedian * 0.55 + base.pricePerSqm * 0.45);
    pricePerSqm = blended;
    mid = blended * input.surfaceSqm;
  }

  const spread = insufficientListings || zoneThin ? 0.18 : 0.1;
  const low = Math.round(mid * (1 - spread));
  const high = Math.round(mid * (1 + spread));

  const dataNote = insufficientListings
    ? {
        fr: `Pas assez d’annonces Tivela comparables (${values.length} < 3). L’estimation s’appuie sur l’agrégat de zone (n = ${zone.sampleCount ?? 0}), indiqué comme tel.`,
        en: `Not enough comparable Tivela listings (${values.length} < 3). The estimate uses the zone aggregate (n = ${zone.sampleCount ?? 0}), labelled as such.`,
        ar: `لا توجد إعلانات تيفيلا كافية للمقارنة (${values.length} < 3). يعتمد التقدير على مجمّع المنطقة (n = ${zone.sampleCount ?? 0}) مع الإفصاح بذلك.`
      }
    : {
        fr: `Estimation mixte : ${values.length} annonces Tivela locales et l’agrégat de zone (n = ${zone.sampleCount ?? 0}). Indicatif, non contractuel.`,
        en: `Blended estimate: ${values.length} local Tivela listings and the zone aggregate (n = ${zone.sampleCount ?? 0}). Indicative, not contractual.`,
        ar: `تقدير مختلط: ${values.length} إعلانات تيفيلا محلية ومجمّع المنطقة (n = ${zone.sampleCount ?? 0}). استرشادي وغير تعاقدي.`
      };

  return {
    ...base,
    low,
    mid: Math.round(mid),
    high,
    pricePerSqm,
    listingSample: values.length,
    listingMedianPerSqm: listingMedian ? Math.round(listingMedian) : null,
    dataNote,
    insufficientListings
  };
}
