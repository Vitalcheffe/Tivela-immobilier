import {
  SELLER_ZONES,
  cityLabel,
  loc,
  zonesForCity,
  type AgencyLocale,
  type AgencyProfile,
  type SellerZone
} from '@/data/agencies';

export const CORRIDOR_TERRITORIES = {
  morocco: [
    { fr: 'Casablanca', en: 'Casablanca', ar: 'الدار البيضاء' },
    { fr: 'Bouskoura', en: 'Bouskoura', ar: 'بوسكورة' },
    { fr: 'Anfa', en: 'Anfa', ar: 'أنفا' },
    { fr: 'Marrakech', en: 'Marrakesh', ar: 'مراكش' },
    { fr: 'Rabat', en: 'Rabat', ar: 'الرباط' },
    { fr: 'Tanger', en: 'Tangier', ar: 'طنجة' }
  ],
  uae: [
    { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' },
    { fr: 'Abu Dhabi', en: 'Abu Dhabi', ar: 'أبوظبي' },
    { fr: 'Ras Al Khaimah', en: 'Ras Al Khaimah', ar: 'رأس الخيمة' },
    { fr: 'Sharjah', en: 'Sharjah', ar: 'الشارقة' }
  ]
} as const;

export interface CoveredPriceBand {
  average: number;
  currency: 'MAD' | 'AED';
  zones: SellerZone[];
  source: 'matched' | 'city';
}

export interface AgencyDossierMetrics {
  listings: number;
  seats: number;
  slaHours: number;
  mandates: number;
  closingDays: number;
  rating: number;
  reviewCount: number;
  price: CoveredPriceBand;
}

function fold(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ')
    .trim();
}

function zoneNeedles(zone: SellerZone): string[] {
  return [zone.slug.replace(/-/g, ' '), zone.name.fr, zone.name.en, zone.name.ar].map(fold).filter(Boolean);
}

function areaMatchesZone(area: string, zone: SellerZone): boolean {
  const hay = fold(area);
  if (!hay) return false;
  return zoneNeedles(zone).some((needle) => hay.includes(needle) || (hay.length >= 4 && needle.includes(hay)));
}

export function coveredPriceBand(agency: AgencyProfile): CoveredPriceBand {
  const matched = SELLER_ZONES.filter((zone) => agency.areas.some((area) => areaMatchesZone(area.fr, zone) || areaMatchesZone(area.en, zone)));
  const zones = matched.length > 0 ? matched : zonesForCity(agency.city);
  const currency = zones[0]?.currency ?? (agency.market === 'AE' ? 'AED' : 'MAD');
  const average = zones.length > 0 ? Math.round(zones.reduce((sum, zone) => sum + zone.pricePerSqm, 0) / zones.length) : 0;
  return {
    average,
    currency,
    zones,
    source: matched.length > 0 ? 'matched' : 'city'
  };
}

export function agencyDossierMetrics(agency: AgencyProfile): AgencyDossierMetrics {
  return {
    listings: agency.portfolio.length,
    seats: agency.team.length,
    slaHours: agency.responseHours,
    mandates: agency.activeMandates,
    closingDays: agency.avgClosingDays,
    rating: agency.rating,
    reviewCount: agency.reviewCount,
    price: coveredPriceBand(agency)
  };
}

export function formatPricePerSqm(value: number, currency: 'MAD' | 'AED', locale: AgencyLocale): string {
  const tag = locale === 'ar' ? 'ar-MA' : locale === 'en' ? 'en-GB' : 'fr-MA';
  const amount = new Intl.NumberFormat(tag, { maximumFractionDigits: 0 }).format(value);
  if (locale === 'ar') {
    const unitCurrency = currency === 'AED' ? 'درهم' : 'درهم مغربي';
    return `${amount} ${unitCurrency}/م²`;
  }
  return `${amount} ${currency}/m²`;
}

export function agencyWhatsAppHref(locale: AgencyLocale, agencyName: string): string {
  const phone = (process.env.NEXT_PUBLIC_WHATSAPP_PHONE || '').replace(/\D/g, '');
  const text =
    locale === 'ar'
      ? `مرحباً، أرغب في عهد تفويض بيع إلى ${agencyName} عبر تيڤيلا.`
      : locale === 'en'
        ? `Hello, I would like to entrust a seller mandate to ${agencyName} via Tivela.`
        : `Bonjour, je souhaite confier un mandat à ${agencyName} via Tivela.`;
  const query = encodeURIComponent(text);
  return phone ? `https://wa.me/${phone}?text=${query}` : `https://wa.me/?text=${query}`;
}

export function agencyProfileTitle(locale: AgencyLocale, agency: AgencyProfile): string {
  const name = loc(locale, agency.name);
  const city = cityLabel(agency.city, locale);
  if (locale === 'en') return `${name} — verified agency dossier, ${city} | Tivela`;
  if (locale === 'ar') return `${name} — ملف وكالة موثّقة، ${city} | تيڤيلا`;
  return `${name} — dossier d’agence vérifiée, ${city} | Tivela`;
}

export function agencyProfileDescription(locale: AgencyLocale, agency: AgencyProfile): string {
  const name = loc(locale, agency.name);
  const city = cityLabel(agency.city, locale);
  const areas = agency.areas.map((area) => loc(locale, area)).join(', ');
  const sla = agency.responseHours;
  const raw =
    locale === 'en'
      ? `${name}, verified ${agency.kind === 'independent' ? 'advisor' : 'agency'} in ${city}. Territories: ${areas}. SLA ${sla} h. Morocco ↔ UAE.`
      : locale === 'ar'
        ? `${name}، ${agency.kind === 'independent' ? 'مستشار' : 'وكالة'} موثّقة في ${city}. المناطق: ${areas}. أجل الرد ${sla} س. المغرب ↔ الإمارات.`
        : `${name}, ${agency.kind === 'independent' ? 'conseiller vérifié' : 'agence vérifiée'} à ${city}. Territoires : ${areas}. SLA ${sla} h. Corridor Maroc ↔ Émirats.`;
  if (raw.length <= 160) return raw;
  return `${raw.slice(0, 157).replace(/\s+\S*$/, '')}…`;
}

export function priceJustification(locale: AgencyLocale, band: CoveredPriceBand): string {
  const listed = band.zones
    .map((zone) => `${loc(locale, zone.name)} ${formatPricePerSqm(zone.pricePerSqm, zone.currency, locale)}`)
    .join(locale === 'ar' ? '، ' : ' · ');
  if (locale === 'en') {
    return band.source === 'matched'
      ? `Average of Tivela zone medians covering this house: ${listed}. Indicative, not a contractual valuation.`
      : `No exact zone match on the dossier; city medians used instead: ${listed}. Indicative, not a contractual valuation.`;
  }
  if (locale === 'ar') {
    return band.source === 'matched'
      ? `متوسط وسائط مناطق تيڤيلا التي تغطيها هذه الدار: ${listed}. أرقام استرشادية وليست تقييماً تعاقدياً.`
      : `لا تطابق تام للمناطق في الملف؛ استُخدمت وسائط المدينة: ${listed}. أرقام استرشادية وليست تقييماً تعاقدياً.`;
  }
  return band.source === 'matched'
    ? `Moyenne des médianes Tivela des zones couvertes : ${listed}. Chiffres indicatifs, non contractuels.`
    : `Aucun recouvrement exact de zone sur le dossier ; médianes de la ville utilisées : ${listed}. Chiffres indicatifs, non contractuels.`;
}
