export interface AggregateHint {
  listingVolume: number | null;
  pricePerSqm: number | null;
}

export function parseAggregateHints(html: string): AggregateHint {
  const text = html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]+>/g, ' ');
  const volumeMatch = text.match(/(\d[\d\s]{1,8})\s*(?:annonces|biens|properties|listings|نتائج)/i);
  const priceMatch = text.match(/(\d[\d\s]{2,8})\s*(?:dh|mad|aed)\s*\/\s*(?:m²|m2|sqm)(?![a-z])/i);
  const listingVolume = volumeMatch ? Number(volumeMatch[1].replace(/\s/g, '')) : null;
  const pricePerSqm = priceMatch ? Number(priceMatch[1].replace(/\s/g, '')) : null;
  return {
    listingVolume: listingVolume && listingVolume > 0 && listingVolume < 1_000_000 ? listingVolume : null,
    pricePerSqm: pricePerSqm && pricePerSqm > 100 && pricePerSqm < 1_000_000 ? pricePerSqm : null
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
