import { emptyExtraction, type BrochureExtraction, type TypologyExtract } from './brochure-schema';
import { normalizeCity } from './limits';

function firstMatch(text: string, patterns: RegExp[]): string | null {
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match?.[1]) return match[1].trim();
  }
  return null;
}

function parseNumber(raw: string | null): number | null {
  if (!raw) return null;
  const cleaned = raw.replace(/\s/g, '').replace(',', '.');
  const value = Number(cleaned);
  return Number.isFinite(value) && value > 0 ? value : null;
}

function detectCity(text: string): string | null {
  const cities = ['Casablanca', 'Bouskoura', 'Marrakech', 'Rabat', 'Tanger', 'Tangier', 'Agadir', 'Dubai', 'Dubaï'];
  for (const city of cities) {
    if (new RegExp(`\\b${city}\\b`, 'i').test(text)) return city;
  }
  return null;
}

function extractTypologies(text: string): TypologyExtract[] {
  const found: TypologyExtract[] = [];
  const pattern = /(\d)\s*(?:chambres?|bedrooms?|br|غرف)\b[^.\n]{0,40}?(\d{2,4})\s*(?:m²|m2|sqm)/gi;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text)) && found.length < 12) {
    const bedrooms = Number(match[1]);
    const surface = Number(match[2]);
    found.push({
      label: `${bedrooms} ch. · ${surface} m²`,
      bedrooms,
      surface_min: surface,
      surface_max: surface,
      price_from: null,
      price_to: null
    });
  }
  return found;
}

function extractPaymentPlan(text: string): { label: string; pct: number }[] {
  const steps: { label: string; pct: number }[] = [];
  const pattern = /(\d{1,2})\s*%\s*([A-Za-zÀ-ÿ\u0600-\u06FF][^.\n%]{0,40})/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text)) && steps.length < 8) {
    const pct = Number(match[1]);
    if (pct > 0 && pct <= 100) steps.push({ pct, label: match[2].trim() });
  }
  const total = steps.reduce((sum, step) => sum + step.pct, 0);
  return total >= 90 && total <= 110 ? steps : [];
}

/** Extraction déterministe utilisée en test et en repli si le LLM est indisponible. */
export function extractBrochureHeuristically(text: string): BrochureExtraction {
  const extraction = emptyExtraction();
  const compact = text.replace(/\u00a0/g, ' ');
  extraction.programme_name = firstMatch(compact, [
    /(?:programme|projet|r[ée]sidence|residence)\s*[:\-–]\s*([^\n]{4,80})/i,
    /^([A-Z][^\n]{4,70})$/m
  ]);
  extraction.developer_name = firstMatch(compact, [/(?:promoteur|developer|ma[îi]tre d.ouvrage)\s*[:\-–]\s*([^\n]{3,80})/i]);
  extraction.city = detectCity(compact);
  extraction.neighborhood = firstMatch(compact, [/(?:quartier|district|neighbourhood|neighborhood)\s*[:\-–]\s*([^\n]{3,80})/i]);
  extraction.address = firstMatch(compact, [/(?:adresse|address)\s*[:\-–]\s*([^\n]{6,160})/i]);
  const city = normalizeCity(extraction.city);
  extraction.country = city === 'dubai' ? 'AE' : city ? 'MA' : /dubai|dubaï|uae|émirats/i.test(compact) ? 'AE' : /maroc|morocco/i.test(compact) ? 'MA' : null;
  extraction.currency = /aed|dirhams?\s*eau/i.test(compact) ? 'AED' : /mad|dh\b|dirham/i.test(compact) ? 'MAD' : extraction.country === 'AE' ? 'AED' : extraction.country === 'MA' ? 'MAD' : null;
  extraction.typologies = extractTypologies(compact);
  const surfaces = extraction.typologies.flatMap((item) => [item.surface_min, item.surface_max]).filter((value): value is number => value != null);
  extraction.surface_min = surfaces.length ? Math.min(...surfaces) : parseNumber(firstMatch(compact, [/(\d{2,4})\s*(?:m²|m2)\s*(?:min|à partir)/i]));
  extraction.surface_max = surfaces.length ? Math.max(...surfaces) : parseNumber(firstMatch(compact, [/(\d{2,4})\s*(?:m²|m2)\s*max/i]));
  extraction.price_from = parseNumber(firstMatch(compact, [/(?:à partir de|from|starting)\s*([\d\s]{4,12})\s*(?:mad|aed|dh)?/i, /prix\s*[:\-–]\s*([\d\s]{4,12})/i]));
  extraction.price_to = parseNumber(firstMatch(compact, [/(?:jusqu.?à|up to)\s*([\d\s]{4,12})/i]));
  extraction.payment_plan = extractPaymentPlan(compact);
  extraction.delivery = firstMatch(compact, [/(?:livraison|delivery|handover)\s*[:\-–]?\s*((?:T[1-4]|Q[1-4])\s*20\d{2}|20\d{2})/i]);
  extraction.description_fr = compact.slice(0, 1200) || null;
  extraction.confidence = {
    programme_name: extraction.programme_name ? 0.45 : 0.1,
    city: extraction.city ? 0.55 : 0.1,
    price_from: extraction.price_from ? 0.4 : 0.1,
    typologies: extraction.typologies.length ? 0.4 : 0.1
  };
  return extraction;
}

export function mergeExtractions(primary: BrochureExtraction, fallback: BrochureExtraction): BrochureExtraction {
  return {
    programme_name: primary.programme_name || fallback.programme_name,
    developer_name: primary.developer_name || fallback.developer_name,
    city: primary.city || fallback.city,
    neighborhood: primary.neighborhood || fallback.neighborhood,
    address: primary.address || fallback.address,
    country: primary.country || fallback.country,
    currency: primary.currency || fallback.currency,
    typologies: primary.typologies.length ? primary.typologies : fallback.typologies,
    surface_min: primary.surface_min ?? fallback.surface_min,
    surface_max: primary.surface_max ?? fallback.surface_max,
    price_from: primary.price_from ?? fallback.price_from,
    price_to: primary.price_to ?? fallback.price_to,
    payment_plan: primary.payment_plan.length ? primary.payment_plan : fallback.payment_plan,
    delivery: primary.delivery || fallback.delivery,
    amenities: primary.amenities.length ? primary.amenities : fallback.amenities,
    description_fr: primary.description_fr || fallback.description_fr,
    description_en: primary.description_en || fallback.description_en,
    description_ar: primary.description_ar || fallback.description_ar,
    confidence: { ...fallback.confidence, ...primary.confidence }
  };
}
