import type { TivelaUIMessage } from './actions';

export const ADVISOR_MEMORY_KEY = 'tivela-advisor-memory';
const MAX_MESSAGES = 40;

export interface AdvisorMemory {
  locale: 'fr' | 'en' | 'ar';
  messages: TivelaUIMessage[];
  updatedAt: string;
}

export function readAdvisorMemory(): AdvisorMemory | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(ADVISOR_MEMORY_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AdvisorMemory;
    if (!Array.isArray(parsed.messages) || parsed.messages.length === 0) return null;
    return {
      locale: parsed.locale === 'en' || parsed.locale === 'ar' ? parsed.locale : 'fr',
      messages: parsed.messages.slice(-MAX_MESSAGES),
      updatedAt: parsed.updatedAt
    };
  } catch {
    return null;
  }
}

export function writeAdvisorMemory(locale: 'fr' | 'en' | 'ar', messages: TivelaUIMessage[]): void {
  if (typeof window === 'undefined') return;
  const usable = messages.filter((message) => message.id !== 'greeting').slice(-MAX_MESSAGES);
  if (usable.length === 0) return;
  const payload: AdvisorMemory = { locale, messages: usable, updatedAt: new Date().toISOString() };
  try {
    window.localStorage.setItem(ADVISOR_MEMORY_KEY, JSON.stringify(payload));
  } catch {
    // Quota dépassé ou stockage indisponible : la conversation reste en mémoire vive.
  }
}

export function clearAdvisorMemory(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(ADVISOR_MEMORY_KEY);
}
