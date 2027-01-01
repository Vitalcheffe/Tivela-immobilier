import { convert } from '../currency';
import { FALLBACK_RATES } from '../constants';
import type { CurrencyCode, RateTable } from '../types';
import type { DiasporaZoneRow } from '../diaspora/zones';

export const INVESTOR_STORAGE_KEY = 'tivela-investor-desk';

export interface InvestorMemo {
  id: string;
  zoneSlug: string;
  title: string;
  ticket: number;
  currency: CurrencyCode;
  medianPricePerSqm: number;
  grossYieldPct: number;
  savedAt: string;
}

export interface InvestorAlert {
  id: string;
  zoneSlug: string;
  kind: 'yield' | 'median';
  threshold: number;
  active: boolean;
}

export interface InvestorDesk {
  ticket: number | null;
  currency: CurrencyCode;
  targetYieldPct: number | null;
  watchlist: string[];
  memos: InvestorMemo[];
  alerts: InvestorAlert[];
  updatedAt: string | null;
}

export const EMPTY_INVESTOR_DESK: InvestorDesk = {
  ticket: null,
  currency: 'MAD',
  targetYieldPct: null,
  watchlist: [],
  memos: [],
  alerts: [],
  updatedAt: null
};

function asCurrency(value: unknown): CurrencyCode {
  return value === 'AED' || value === 'EUR' || value === 'USD' || value === 'MAD' ? value : 'MAD';
}

function asPositive(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null;
}

export function sanitizeInvestorDesk(input: unknown): InvestorDesk {
  const raw = input && typeof input === 'object' ? (input as Record<string, unknown>) : {};
  const watchlist = Array.isArray(raw.watchlist)
    ? [...new Set(raw.watchlist.filter((item): item is string => typeof item === 'string' && item.trim().length > 0).map((item) => item.trim().slice(0, 80)))]
    : [];
  const memos = Array.isArray(raw.memos)
    ? raw.memos
        .map((item) => sanitizeMemo(item))
        .filter((item): item is InvestorMemo => item !== null)
        .slice(0, 40)
    : [];
  const alerts = Array.isArray(raw.alerts)
    ? raw.alerts
        .map((item) => sanitizeAlert(item))
        .filter((item): item is InvestorAlert => item !== null)
        .slice(0, 40)
    : [];
  return {
    ticket: asPositive(raw.ticket),
    currency: asCurrency(raw.currency),
    targetYieldPct: asPositive(raw.targetYieldPct),
    watchlist: watchlist.slice(0, 40),
    memos,
    alerts,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : null
  };
}

function sanitizeMemo(input: unknown): InvestorMemo | null {
  if (!input || typeof input !== 'object') return null;
  const raw = input as Record<string, unknown>;
  if (typeof raw.id !== 'string' || typeof raw.zoneSlug !== 'string' || typeof raw.title !== 'string') return null;
  const ticket = asPositive(raw.ticket);
  const median = asPositive(raw.medianPricePerSqm);
  if (!ticket || !median) return null;
  return {
    id: raw.id.slice(0, 80),
    zoneSlug: raw.zoneSlug.slice(0, 80),
    title: raw.title.slice(0, 160),
    ticket,
    currency: asCurrency(raw.currency),
    medianPricePerSqm: median,
    grossYieldPct: typeof raw.grossYieldPct === 'number' && Number.isFinite(raw.grossYieldPct) ? raw.grossYieldPct : 0,
    savedAt: typeof raw.savedAt === 'string' ? raw.savedAt : new Date().toISOString()
  };
}

function sanitizeAlert(input: unknown): InvestorAlert | null {
  if (!input || typeof input !== 'object') return null;
  const raw = input as Record<string, unknown>;
  if (typeof raw.id !== 'string' || typeof raw.zoneSlug !== 'string') return null;
  if (raw.kind !== 'yield' && raw.kind !== 'median') return null;
  const threshold = asPositive(raw.threshold);
  if (!threshold) return null;
  return {
    id: raw.id.slice(0, 80),
    zoneSlug: raw.zoneSlug.slice(0, 80),
    kind: raw.kind,
    threshold,
    active: raw.active !== false
  };
}

export function watchlistRows(desk: InvestorDesk, zones: DiasporaZoneRow[]): DiasporaZoneRow[] {
  const bySlug = new Map(zones.map((zone) => [zone.slug, zone]));
  return desk.watchlist.map((slug) => bySlug.get(slug)).filter((zone): zone is DiasporaZoneRow => Boolean(zone));
}

export function zonesMeetingYield(zones: DiasporaZoneRow[], targetYieldPct: number | null): DiasporaZoneRow[] {
  if (!targetYieldPct) return [];
  return zones.filter((zone) => zone.grossYieldPct >= targetYieldPct);
}

export function ticketAreaSqm(
  ticket: number,
  currency: CurrencyCode,
  zone: DiasporaZoneRow,
  rates: RateTable = FALLBACK_RATES
): number {
  if (ticket <= 0 || zone.medianPricePerSqm <= 0) return 0;
  const median = convert(zone.medianPricePerSqm, zone.currency, currency, rates);
  return median > 0 ? ticket / median : 0;
}

export function alertTriggered(alert: InvestorAlert, zone: DiasporaZoneRow | undefined): boolean {
  if (!alert.active || !zone) return false;
  if (alert.kind === 'yield') return zone.grossYieldPct >= alert.threshold;
  return zone.medianPricePerSqm >= alert.threshold;
}

export function readLocalInvestorDesk(): InvestorDesk {
  if (typeof window === 'undefined') return { ...EMPTY_INVESTOR_DESK };
  try {
    const raw = window.localStorage.getItem(INVESTOR_STORAGE_KEY);
    if (!raw) return { ...EMPTY_INVESTOR_DESK };
    return sanitizeInvestorDesk(JSON.parse(raw));
  } catch {
    return { ...EMPTY_INVESTOR_DESK };
  }
}

export function writeLocalInvestorDesk(desk: InvestorDesk): InvestorDesk {
  const next = sanitizeInvestorDesk({ ...desk, updatedAt: new Date().toISOString() });
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(INVESTOR_STORAGE_KEY, JSON.stringify(next));
  }
  return next;
}
