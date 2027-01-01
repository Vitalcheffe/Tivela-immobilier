import {
  DIASPORA_STEP_IDS,
  DIASPORA_STEPS,
  isDiasporaStepId,
  type DiasporaStepId
} from './protocol';

export interface DiasporaProgress {
  completed: DiasporaStepId[];
  checks: string[];
  budget: number | null;
  currency: 'MAD' | 'AED' | 'EUR' | 'USD';
  corridor: 'MA' | 'AE' | 'both';
  zoneSlug: string | null;
  price: number | null;
  updatedAt: string | null;
}

export const EMPTY_DIASPORA_PROGRESS: DiasporaProgress = {
  completed: [],
  checks: [],
  budget: null,
  currency: 'MAD',
  corridor: 'both',
  zoneSlug: null,
  price: null,
  updatedAt: null
};

const CHECK_IDS = new Set(DIASPORA_STEPS.flatMap((step) => step.checks.map((check) => check.id)));

function asCurrency(value: unknown): DiasporaProgress['currency'] {
  return value === 'AED' || value === 'EUR' || value === 'USD' || value === 'MAD' ? value : 'MAD';
}

function asCorridor(value: unknown): DiasporaProgress['corridor'] {
  return value === 'MA' || value === 'AE' || value === 'both' ? value : 'both';
}

function asPositive(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null;
}

export function sanitizeDiasporaProgress(input: unknown): DiasporaProgress {
  const raw = input && typeof input === 'object' ? (input as Record<string, unknown>) : {};
  const completed = Array.isArray(raw.completed)
    ? raw.completed.filter((item): item is DiasporaStepId => typeof item === 'string' && isDiasporaStepId(item))
    : [];
  const uniqueCompleted = DIASPORA_STEP_IDS.filter((id) => completed.includes(id));
  const checks = Array.isArray(raw.checks)
    ? raw.checks.filter((item): item is string => typeof item === 'string' && CHECK_IDS.has(item))
    : [];
  return {
    completed: uniqueCompleted,
    checks: [...new Set(checks)],
    budget: asPositive(raw.budget),
    currency: asCurrency(raw.currency),
    corridor: asCorridor(raw.corridor),
    zoneSlug: typeof raw.zoneSlug === 'string' && raw.zoneSlug.trim() ? raw.zoneSlug.trim().slice(0, 80) : null,
    price: asPositive(raw.price),
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : null
  };
}

export function diasporaProgressPct(progress: DiasporaProgress): number {
  return Math.round((progress.completed.length / DIASPORA_STEP_IDS.length) * 100);
}

export function readLocalDiasporaProgress(): DiasporaProgress {
  if (typeof window === 'undefined') return { ...EMPTY_DIASPORA_PROGRESS };
  try {
    const raw = window.localStorage.getItem('tivela-diaspora-progress');
    if (!raw) return { ...EMPTY_DIASPORA_PROGRESS };
    return sanitizeDiasporaProgress(JSON.parse(raw));
  } catch {
    return { ...EMPTY_DIASPORA_PROGRESS };
  }
}

export function writeLocalDiasporaProgress(progress: DiasporaProgress): DiasporaProgress {
  const next = sanitizeDiasporaProgress({ ...progress, updatedAt: new Date().toISOString() });
  if (typeof window !== 'undefined') {
    window.localStorage.setItem('tivela-diaspora-progress', JSON.stringify(next));
  }
  return next;
}
