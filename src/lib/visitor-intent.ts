export const VISITOR_INTENT_KEY = 'tivela-visitor-intent';

export type VisitorIntent = {
  budget: number;
  currency: 'MAD' | 'AED' | 'EUR' | 'USD';
  maZone: string;
  aeZone: string;
  zone: string;
};

const CURRENCIES = new Set(['MAD', 'AED', 'EUR', 'USD']);

export function readVisitorIntent(): VisitorIntent | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(VISITOR_INTENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<VisitorIntent>;
    const budget = Number(parsed.budget);
    if (!Number.isFinite(budget) || budget <= 0) return null;
    const currency = CURRENCIES.has(String(parsed.currency)) ? (parsed.currency as VisitorIntent['currency']) : 'MAD';
    return {
      budget: Math.round(budget),
      currency,
      maZone: typeof parsed.maZone === 'string' ? parsed.maZone : '',
      aeZone: typeof parsed.aeZone === 'string' ? parsed.aeZone : '',
      zone: typeof parsed.zone === 'string' ? parsed.zone : ''
    };
  } catch {
    return null;
  }
}

export function writeVisitorIntent(patch: Partial<VisitorIntent>): VisitorIntent | null {
  if (typeof window === 'undefined') return null;
  const current = readVisitorIntent() ?? {
    budget: 3_000_000,
    currency: 'MAD' as const,
    maZone: '',
    aeZone: '',
    zone: ''
  };
  const next: VisitorIntent = {
    budget: patch.budget && patch.budget > 0 ? Math.round(patch.budget) : current.budget,
    currency: patch.currency && CURRENCIES.has(patch.currency) ? patch.currency : current.currency,
    maZone: patch.maZone ?? current.maZone,
    aeZone: patch.aeZone ?? current.aeZone,
    zone: patch.zone ?? current.zone
  };
  window.localStorage.setItem(VISITOR_INTENT_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event('tivela-visitor-intent'));
  return next;
}
