import type { BudgetTier } from './locale';

export const VAULT_STORAGE_KEY = 'tivela-offmarket-vault';

export interface VaultSession {
  accessId: string;
  signedAt: string;
  buyerName: string;
  phone: string;
  email: string;
  budgetTier: BudgetTier;
  unlockedIds: string[];
}

export function createAccessId(): string {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `TVL-NDA-${stamp}-${rand}`;
}

export function readVaultSession(): VaultSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(VAULT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as VaultSession;
    if (!parsed?.accessId || !parsed.buyerName || !Array.isArray(parsed.unlockedIds)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeVaultSession(session: VaultSession): void {
  window.localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(session));
}

export function unlockDossier(session: VaultSession, dossierId: string): VaultSession {
  if (session.unlockedIds.includes(dossierId)) return session;
  return { ...session, unlockedIds: [...session.unlockedIds, dossierId] };
}
