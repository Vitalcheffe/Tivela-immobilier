'use client';

export type PrefsHub = 'MA' | 'AE' | 'compare';
export type PrefsCurrency = 'MAD' | 'AED' | 'EUR' | 'USD';
export type PrefsIntent = 'buy' | 'rent' | 'invest' | 'sell' | null;

export interface TivelaPrefs {
  hub: PrefsHub;
  budget: number | null;
  currency: PrefsCurrency;
  intent: PrefsIntent;
  shortlist: string[];
}

const KEY = 'tivela:prefs';

const DEFAULTS: TivelaPrefs = {
  hub: 'compare',
  budget: null,
  currency: 'MAD',
  intent: null,
  shortlist: []
};

function asHub(value: unknown): PrefsHub {
  return value === 'MA' || value === 'AE' || value === 'compare' ? value : DEFAULTS.hub;
}

function asCurrency(value: unknown): PrefsCurrency {
  return value === 'MAD' || value === 'AED' || value === 'EUR' || value === 'USD' ? value : DEFAULTS.currency;
}

function asIntent(value: unknown): PrefsIntent {
  return value === 'buy' || value === 'rent' || value === 'invest' || value === 'sell' ? value : null;
}

export function readPrefs(): TivelaPrefs {
  if (typeof window === 'undefined') return { ...DEFAULTS, shortlist: [] };
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULTS, shortlist: [] };
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return { ...DEFAULTS, shortlist: [] };
    const row = parsed as Record<string, unknown>;
    const budget = typeof row.budget === 'number' && Number.isFinite(row.budget) ? row.budget : null;
    const shortlist = Array.isArray(row.shortlist)
      ? row.shortlist.filter((item): item is string => typeof item === 'string' && item.length > 0)
      : [];
    return {
      hub: asHub(row.hub),
      budget,
      currency: asCurrency(row.currency),
      intent: asIntent(row.intent),
      shortlist
    };
  } catch {
    return { ...DEFAULTS, shortlist: [] };
  }
}

export function writePrefs(patch: Partial<TivelaPrefs>): TivelaPrefs {
  const next = { ...readPrefs(), ...patch };
  if (patch.shortlist) {
    next.shortlist = [...new Set(patch.shortlist.filter(Boolean))];
  }
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent('tivela:prefs'));
  } catch {
    /* stockage indisponible */
  }
  return next;
}

export function toggleZoneShortlist(slug: string): TivelaPrefs {
  const current = readPrefs();
  const shortlist = current.shortlist.includes(slug)
    ? current.shortlist.filter((item) => item !== slug)
    : [...current.shortlist, slug];
  return writePrefs({ shortlist });
}
