export type PrefsHub = 'MA' | 'AE' | 'compare';
export type PrefsCurrency = 'MAD' | 'AED' | 'EUR' | 'USD';
export type PrefsIntent = 'buy' | 'rent' | 'invest' | 'sell';

export interface TivelaPrefs {
  hub: PrefsHub;
  budget: number | null;
  currency: PrefsCurrency;
  intent: PrefsIntent | null;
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

function isHub(value: unknown): value is PrefsHub {
  return value === 'MA' || value === 'AE' || value === 'compare';
}

function isCurrency(value: unknown): value is PrefsCurrency {
  return value === 'MAD' || value === 'AED' || value === 'EUR' || value === 'USD';
}

function isIntent(value: unknown): value is PrefsIntent {
  return value === 'buy' || value === 'rent' || value === 'invest' || value === 'sell';
}

export function readPrefs(): TivelaPrefs {
  if (typeof window === 'undefined') return DEFAULTS;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return DEFAULTS;
    const parsed = JSON.parse(raw) as Partial<TivelaPrefs>;
    return {
      hub: isHub(parsed.hub) ? parsed.hub : DEFAULTS.hub,
      budget: typeof parsed.budget === 'number' && Number.isFinite(parsed.budget) ? parsed.budget : null,
      currency: isCurrency(parsed.currency) ? parsed.currency : DEFAULTS.currency,
      intent: isIntent(parsed.intent) ? parsed.intent : null,
      shortlist: Array.isArray(parsed.shortlist) ? parsed.shortlist.filter((item) => typeof item === 'string') : []
    };
  } catch {
    return DEFAULTS;
  }
}

export function writePrefs(patch: Partial<TivelaPrefs>): TivelaPrefs {
  const current = readPrefs();
  const next: TivelaPrefs = {
    ...current,
    ...patch,
    shortlist: patch.shortlist ?? current.shortlist
  };
  window.localStorage.setItem(KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent('tivela:prefs'));
  return next;
}

export function toggleShortlist(slug: string): TivelaPrefs {
  const current = readPrefs();
  const shortlist = current.shortlist.includes(slug)
    ? current.shortlist.filter((item) => item !== slug)
    : [...current.shortlist, slug].slice(0, 12);
  return writePrefs({ shortlist });
}
