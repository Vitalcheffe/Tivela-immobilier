import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let browserClient: SupabaseClient | null | undefined;

export function isBrowserSupabaseConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export function getBrowserSupabase(): SupabaseClient | null {
  if (browserClient !== undefined) return browserClient;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    browserClient = null;
    return null;
  }
  browserClient = createClient(url, key, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  });
  return browserClient;
}

export function mapAuthError(message: string | undefined, copy: {
  invalidCredentials: string;
  emailNotConfirmed: string;
  alreadyRegistered: string;
  rateLimit: string;
  generic: string;
}): string {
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
