export type PrefHub = 'MA' | 'AE' | 'compare';
export type PrefCurrency = 'MAD' | 'AED' | 'EUR' | 'USD';
export type PrefIntent = 'buy' | 'rent' | 'invest' | 'sell';

export interface TivelaPrefs {
  hub: PrefHub;
  budget: number | null;
  currency: PrefCurrency;
  intent: PrefIntent | null;
  shortlist: string[];
}

const KEY = 'tivela:prefs';

const DEFAULTS: TivelaPrefs = {
  hub: 'MA',
  budget: null,
  currency: 'MAD',
  intent: null,
  shortlist: []
};

function isHub(value: unknown): value is PrefHub {
  return value === 'MA' || value === 'AE' || value === 'compare';
}

function isCurrency(value: unknown): value is PrefCurrency {
  return value === 'MAD' || value === 'AED' || value === 'EUR' || value === 'USD';
}

function isIntent(value: unknown): value is PrefIntent {
  return value === 'buy' || value === 'rent' || value === 'invest' || value === 'sell';
}

export function readPrefs(): TivelaPrefs {
  if (typeof window === 'undefined') return { ...DEFAULTS, shortlist: [] };
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULTS, shortlist: [] };
    const parsed = JSON.parse(raw) as Partial<TivelaPrefs>;
    return {
      hub: isHub(parsed.hub) ? parsed.hub : DEFAULTS.hub,
      budget: typeof parsed.budget === 'number' && Number.isFinite(parsed.budget) ? parsed.budget : null,
      currency: isCurrency(parsed.currency) ? parsed.currency : DEFAULTS.currency,
      intent: isIntent(parsed.intent) ? parsed.intent : null,
      shortlist: Array.isArray(parsed.shortlist) ? parsed.shortlist.filter((item) => typeof item === 'string') : []
    };
  } catch {
    return { ...DEFAULTS, shortlist: [] };
  }
}

export function writePrefs(patch: Partial<TivelaPrefs>): TivelaPrefs {
  const current = readPrefs();
  const next: TivelaPrefs = {
    hub: patch.hub ?? current.hub,
    budget: patch.budget !== undefined ? patch.budget : current.budget,
    currency: patch.currency ?? current.currency,
    intent: patch.intent !== undefined ? patch.intent : current.intent,
    shortlist: patch.shortlist ?? current.shortlist
  };
  window.localStorage.setItem(KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent('tivela:prefs', { detail: next }));
  return next;
}
