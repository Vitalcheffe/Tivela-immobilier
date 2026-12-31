export interface AggregateHint {
  listingVolume: number | null;
  pricePerSqm: number | null;
}

/* Fourchettes de prix de vente au m² plausibles par devise. En dehors, la valeur lue sur une
   page est un artefact (loyer, autre unité, mauvais bloc) : on ne la stocke pas. */
export const PLAUSIBLE_PRICE_PER_SQM: Record<string, [number, number]> = {
  MAD: [3000, 60000],
  AED: [5000, 80000]
};

export function isPlausiblePricePerSqm(value: number | null | undefined, currency: string): value is number {
  if (value == null) return false;
  const range = PLAUSIBLE_PRICE_PER_SQM[currency] ?? [100, 1_000_000];
  return value >= range[0] && value <= range[1];
}

export function parseAggregateHints(html: string, currency = 'MAD'): AggregateHint {
  const text = html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]+>/g, ' ');
  const volumeMatch = text.match(/(\d[\d\s]{1,8})\s*(?:annonces|biens|properties|listings|نتائج)/i);
  const priceMatch = text.match(/(\d[\d\s]{2,8})\s*(?:dh|mad|aed)\s*\/\s*(?:m²|m2|sqm)(?![a-z])/i);
  const listingVolume = volumeMatch ? Number(volumeMatch[1].replace(/\s/g, '')) : null;
  const pricePerSqm = priceMatch ? Number(priceMatch[1].replace(/\s/g, '')) : null;
  return {
    listingVolume: listingVolume && listingVolume > 0 && listingVolume < 1_000_000 ? listingVolume : null,
    pricePerSqm: isPlausiblePricePerSqm(pricePerSqm, currency) ? pricePerSqm : null
  };
}

export interface ProgrammeLeadHint {
  programmeName: string;
  developerName: string | null;
  city: string;
}

export function parseProgrammeLeads(html: string, city: string): ProgrammeLeadHint[] {
  const leads: ProgrammeLeadHint[] = [];
  const pattern = /(?:programme|projet|résidence|residence|project)\s*[:\-–]?\s*([A-ZÀ-Ÿ][^<\n]{3,60})/gi;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(html)) && leads.length < 8) {
    const name = match[1].replace(/<[^>]+>/g, '').trim();
    if (name.length < 4) continue;
    leads.push({ programmeName: name.slice(0, 80), developerName: null, city });
  }
  return leads;
}

export function median(values: number[]): number | null {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}
