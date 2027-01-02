import type { ZoneMedian } from '@/lib/data';
import type { PublicIntelRow } from '@/lib/market-intel/public';
import { isPlausiblePricePerSqm } from '@/lib/market-intel/parse-aggregates';
import { observationWindowLabel, zoneSourceLabel } from '@/lib/market/provenance';
import { ipaiForCity } from './sourced-facts';
import type { AssistantLocale } from './language';

export interface MarketPriceQuery {
  city?: string;
  zone?: string;
  country?: 'MA' | 'AE';
}

export const MARKET_PRICES_DISCLAIMER =
  'Estimations Tivela au m² (médianes de quartier et agrégats publics), pas des annonces ni des offres.';

const MARKET_PRICES_DISCLAIMERS: Record<'fr' | 'en' | 'ar', string> = {
  fr: MARKET_PRICES_DISCLAIMER,
  en: 'Tivela estimates per m² (neighbourhood medians and public aggregates), not listings or offers.',
  ar: 'تقديرات تيفيلا للمتر المربع (وسيطات الأحياء ومؤشرات عامة)، ليست إعلانات ولا عروضاً.'
};

export function marketPricesDisclaimer(locale: 'fr' | 'en' | 'ar'): string {
  return MARKET_PRICES_DISCLAIMERS[locale] ?? MARKET_PRICES_DISCLAIMER;
}

const norm = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\u0600-\u06FF]+/g, ' ')
    .trim();

/* Variantes d'écriture courantes des villes et quartiers — translittérations
 * arabes usuelles, acronymes, orthographe américaine — ramenées au libellé
 * canonique du référentiel market_zones. Exprimées sur la forme normalisée,
 * d'après les noms réels du référentiel (ex. Dubai Marina = « مرسى دبي »,
 * souvent écrit « مرينا » ; Casablanca = « الدار البيضاء », souvent écrite
 * « كازا »). */
const QUERY_ALIASES: Array<[variant: string, canonical: string]> = [
  ['مرينا', 'مرسى'],
  ['كازا', 'الدار البيضاء'],
  ['عين دياب', 'عين الذئاب'],
  ['جي في سي', 'قرية جميرا الدائرية'],
  ['داون تاون', 'وسط مدينة'],
  ['بزنس باي', 'الخليج التجاري'],
  ['jvc', 'jumeirah village circle'],
  ['harbor', 'harbour']
];

function canonical(value: string): string {
  let out = norm(value);
  for (const [variant, canonicalForm] of QUERY_ALIASES) {
    // Ne pas réécrire si la forme canonique est déjà présente : « الدار
    // البيضاء » ne doit pas redevenir « الدار الدار البيضاء ».
    if (out.includes(norm(variant)) && !out.includes(norm(canonicalForm))) {
      out = out.replace(norm(variant), norm(canonicalForm));
    }
  }
  return out;
}

export const same = (a: string, b: string) => {
  const x = canonical(a);
  const y = canonical(b);
  if (x === y) return true;
  if (x.length >= 3 && (x.includes(y) || y.includes(x))) return true;
  // Tolérance à l'ordre des mots (arabe notamment : « دبي مرسى » ≈ « مرسى دبي »).
  const tx = x.split(' ').filter(Boolean);
  const ty = y.split(' ').filter(Boolean);
  if (tx.length > 1 && tx.length === ty.length && tx.every((t) => ty.includes(t))) return true;
  return false;
};

/** Retrouve une zone de marché par son nom (FR/EN/AR ou slug), éventuellement dans une ville donnée. */
export function findZoneByName(
  zones: ZoneMedian[],
  zone: string,
  city?: string
): ZoneMedian | null {
  const cityOk = (z: ZoneMedian) =>
    !city || same(z.city, city) || same(z.cityLabel.fr, city) || same(z.cityLabel.en, city) || same(z.cityLabel.ar, city);
  const zoneOk = (z: ZoneMedian) =>
    same(z.slug, zone) || same(z.name.fr, zone) || same(z.name.en, zone) || same(z.name.ar, zone);
  return zones.find((z) => cityOk(z) && zoneOk(z)) ?? zones.find((z) => zoneOk(z)) ?? null;
}

/** Sélectionne les estimations de marché qui répondent à une question de prix. */
export function marketPricesFor(
  zones: ZoneMedian[],
  intel: PublicIntelRow[],
  query: MarketPriceQuery,
  locale: AssistantLocale
) {
  const inCountry = (country: string) => (query.country ? country === query.country : true);
  const cityMatches = (city: string, label: string) => !query.city || same(city, query.city) || same(label, query.city);

  // Filtre par zone demandée ; si aucune zone ne correspond (quartier mal
  // orthographié, inexistant), on retombe sur les zones de la ville plutôt
  // que de répondre vide — la question porte quand même sur cette ville.
  const byCity = zones.filter((z) => inCountry(z.country)).filter((z) => cityMatches(z.city, z.cityLabel[locale]));
  // `query.zone` est optionnel : on le capture dans une constante non nulle
  // pour que TypeScript le rétrécisse aussi à l'intérieur des callbacks.
  const zoneQuery = query.zone?.trim() ?? '';
  const byZone = zoneQuery
    ? byCity.filter((z) => same(z.name[locale], zoneQuery) || same(z.slug, zoneQuery) || same(z.name.fr, zoneQuery) || same(z.name.en, zoneQuery) || same(z.name.ar, zoneQuery))
    : [];
  const source = !zoneQuery ? byCity : byZone.length > 0 ? byZone : byCity;

  const zoneRows = source
    .sort((a, b) => b.medianPricePerSqm - a.medianPricePerSqm)
    .slice(0, 8)
    .map((z) => ({
      zone: z.name[locale],
      city: z.cityLabel[locale],
      country: z.country,
      currency: z.currency,
      medianPricePerSqm: Math.round(z.medianPricePerSqm),
      rangePerSqm: z.p25PricePerSqm > 0 && z.p75PricePerSqm > 0 ? [Math.round(z.p25PricePerSqm), Math.round(z.p75PricePerSqm)] : null,
      grossYieldPct: z.grossYieldPct > 0 ? z.grossYieldPct : null,
      yoyDeltaPct: z.yoyDeltaPct || null,
      sampleCount: z.sampleCount,
      confidence: z.confidence,
      source: zoneSourceLabel(
        {
          source: z.source,
          updated_at: z.updatedAt,
          observation_start: z.observationStart,
          observation_end: z.observationEnd,
          band_method: z.bandMethod,
          median_price_per_sqm: z.medianPricePerSqm,
          p25_price_per_sqm: z.p25PricePerSqm,
          p75_price_per_sqm: z.p75PricePerSqm,
          country: z.country,
          sample_count: z.sampleCount
        },
        locale
      ),
      observation: observationWindowLabel(
        {
          source: z.source,
          updated_at: z.updatedAt,
          observation_start: z.observationStart,
          observation_end: z.observationEnd,
          median_price_per_sqm: z.medianPricePerSqm,
          country: z.country
        },
        locale
      ),
      lat: z.lat,
      lng: z.lng,
      slug: z.slug
    }));

  const publicAggregates = intel
    .filter((row) => row.price_per_sqm_median != null)
    // Un agrégat public ne vaut que s'il repose sur assez d'annonces et reste dans une fourchette plausible.
    .filter((row) => (row.sample_count ?? 0) >= 5 && isPlausiblePricePerSqm(row.price_per_sqm_median, row.currency))
    .filter((row) => inCountry(row.country))
    .filter((row) => !query.city || same(row.city, query.city))
    .slice(0, 6)
    .map((row) => ({
      city: row.city,
      zone: row.zone,
      propertyType: row.property_type,
      currency: row.currency,
      medianPricePerSqm: Math.round(row.price_per_sqm_median as number),
      sampleCount: row.sample_count ?? 0,
      trendPct: row.trend_pct,
      period: row.period,
      collectedAt: row.collected_at?.slice(0, 10) ?? null
    }));

  const ipaiCity = query.city && query.country !== 'AE' ? query.city : query.country === 'AE' ? undefined : zoneRows[0]?.city;

  return {
    zones: zoneRows,
    publicAggregates,
    ipai: query.country === 'AE' ? null : ipaiForCity(typeof ipaiCity === 'string' ? ipaiCity.toLowerCase() : undefined, locale),
    empty: zoneRows.length === 0 && publicAggregates.length === 0,
    disclaimer: marketPricesDisclaimer(locale)
  };
}
