export { getBrowserSupabase, isBrowserSupabaseConfigured } from '@/lib/supabase/client';

export function mapAuthError(
  message: string | undefined,
  copy: {
    invalidCredentials: string;
    emailNotConfirmed: string;
    alreadyRegistered: string;
    rateLimit: string;
    generic: string;
    magicUnavailable: string;
  }
): string {
  const text = (message ?? '').toLowerCase();
  if (text.includes('invalid login') || text.includes('invalid credentials')) return copy.invalidCredentials;
  if (text.includes('email not confirmed')) return copy.emailNotConfirmed;
  if (text.includes('already registered') || text.includes('already been registered')) return copy.alreadyRegistered;
  if (text.includes('rate') || text.includes('too many')) return copy.rateLimit;
  return copy.generic;
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}
