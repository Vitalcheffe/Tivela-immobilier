import type { ZoneMedian } from '@/lib/data';
import {
  computeSmartEstimate,
  type EstimateCondition,
  type EstimatePropertyType,
  type SmartEstimateResult
} from '@/lib/smart-estimate';

let OWNER_ZONE_CATALOG: ZoneMedian[] = [];

export function setOwnerZones(zones: ZoneMedian[]) {
  OWNER_ZONE_CATALOG = zones;
}

export type SaleStrategy = 'fast' | 'optimal' | 'offmarket';
export type OwnerStep = 1 | 2 | 3 | 4;
export type PitchDecision = 'pending' | 'accepted' | 'declined';

export interface OwnerEstimateInput {
  city: string;
  zone: string;
  propertyType: EstimatePropertyType;
  surfaceSqm: number;
  condition: EstimateCondition;
  pool: boolean;
  garden: boolean;
  terrace: boolean;
}

/**
 * Pitch réel reçu via /api/workspace/pitches. Seuls les champs portés
 * par l'API sont représentés ; tout champ inconnu reste `null` et
 * l'interface affiche « — ». Aucun enrichissement inventé.
 */
export interface OwnerPitch {
  id: string;
  listingId: string | null;
  firm: string | null;
  kind: 'agency' | 'agent' | null;
  city: string | null;
  commissionPct: number | null;
  exclusivityDays: number | null;
  message: string | null;
  status: string | null;
}

/** Signal acheteur réel : lead /api/workspace/owner-signals lié au bien pitché. */
export interface OwnerSignal {
  id: string;
  createdAt: string | null;
  name: string | null;
  interest: string | null;
  interestProperty: string | null;
  source: string | null;
  status: string | null;
}

export interface StrategyQuote {
  id: SaleStrategy;
  asking: number;
  horizonDays: number;
}

export const DEFAULT_ESTIMATE: OwnerEstimateInput = {
  city: 'casablanca',
  zone: 'bouskoura-golf',
  propertyType: 'villa',
  surfaceSqm: 420,
  condition: 'renovated',
  pool: true,
  garden: true,
  terrace: true
};

export function ownerCities() {
  const seen = new Map<string, ZoneMedian['cityLabel']>();
  for (const zone of OWNER_ZONE_CATALOG) if (!seen.has(zone.city)) seen.set(zone.city, zone.cityLabel);
  return Array.from(seen.entries()).map(([slug, label]) => ({ slug, label }));
}

export const OWNER_CITIES = ownerCities();

export function zonesForOwnerCity(city: string) {
  return OWNER_ZONE_CATALOG.filter((zone) => zone.city === city);
}

export function runOwnerEstimate(input: OwnerEstimateInput): SmartEstimateResult {
  const zone = OWNER_ZONE_CATALOG.find((item) => item.city === input.city && item.slug === input.zone) ?? zonesForOwnerCity(input.city)[0];
  if (!zone) {
    throw new Error(`Unknown owner zone ${input.city}/${input.zone}`);
  }
  return computeSmartEstimate({
    city: zone.city,
    zone: zone.slug,
    propertyType: input.propertyType,
    surfaceSqm: input.surfaceSqm,
    condition: input.condition,
    amenities: { pool: input.pool, garden: input.garden, terrace: input.terrace }
  }, zone);
}

export function quoteStrategies(estimate: SmartEstimateResult): StrategyQuote[] {
  return [
    { id: 'fast', asking: estimate.low, horizonDays: 42 },
    { id: 'optimal', asking: estimate.mid, horizonDays: 78 },
    { id: 'offmarket', asking: estimate.high, horizonDays: 110 }
  ];
}

export function recommendedStrategy(estimate: SmartEstimateResult): SaleStrategy {
  if (estimate.deltaVsZonePct >= 8) return 'optimal';
  if (estimate.confidence === 'low') return 'fast';
  return 'optimal';
}

export const NOTARY_DOCS = ['titre', 'mandat', 'kyc', 'compromis', 'acte'] as const;
export type NotaryDocId = (typeof NOTARY_DOCS)[number];

/** Mappe une ligne de pitch API vers la carte propriétaire. Champs réels uniquement. */
export function mapApiPitch(raw: Record<string, unknown>): OwnerPitch | null {
  const id = typeof raw.id === 'string' && raw.id.length > 0 ? raw.id : null;
  if (!id) return null;
  const str = (value: unknown): string | null =>
    typeof value === 'string' && value.length > 0 ? value : null;
  const num = (value: unknown): number | null =>
    typeof value === 'number' && Number.isFinite(value) ? value : null;
  const agencyId = raw.agency_id;
  return {
    id,
    listingId: str(raw.listing_id),
    firm: str(raw.pitcher_name) ?? str(raw.agency_name),
    kind: agencyId != null ? 'agency' : 'agent',
    city: str(raw.city),
    commissionPct: num(raw.commission_pct) ?? num(raw.commissionPct),
    exclusivityDays: num(raw.exclusivity_days) ?? num(raw.exclusivityDays),
    message: str(raw.pitch_message),
    status: str(raw.status)
  };
}

/** Mappe une ligne de signal acheteur API. Champs réels uniquement. */
export function mapApiSignal(raw: Record<string, unknown>): OwnerSignal | null {
  const id = typeof raw.id === 'string' && raw.id.length > 0 ? raw.id : null;
  if (!id) return null;
  const str = (value: unknown): string | null =>
    typeof value === 'string' && value.length > 0 ? value : null;
  return {
    id,
    createdAt: str(raw.created_at),
    name: str(raw.name),
    interest: str(raw.interest),
    interestProperty: str(raw.interest_property),
    source: str(raw.source),
    status: str(raw.status)
  };
}
