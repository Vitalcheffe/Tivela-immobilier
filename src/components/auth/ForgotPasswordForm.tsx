'use client';

import { useState } from 'react';
import { useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { MixedHeading } from '@/components/ui/MixedHeading';
import { authCopy } from './copy';
import { AuthAlert } from './AuthAlert';
import { AuthShell } from './AuthShell';
import { getBrowserSupabase, isBrowserSupabaseConfigured, isValidEmail } from './supabase-browser';

export function ForgotPasswordForm() {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const copy = authCopy(locale);
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    if (!isValidEmail(email)) {
      setError(copy.invalidEmail);
      return;
    }
    const supabase = getBrowserSupabase();
    if (!supabase || !isBrowserSupabaseConfigured()) {
      setError(copy.errors.generic);
      return;
    }
    setBusy(true);
    try {
      const redirectTo = `${window.location.origin}/${locale}/auth/callback?type=recovery&next=/${locale}/reset-password`;
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
      if (resetError) {
        setError(copy.errors.generic);
        return;
      }
      setSuccess(copy.forgotSent);
    } catch {
      setError(copy.errors.generic);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell>
      <span className="pill-lilac">{copy.forgotEyebrow}</span>
      <MixedHeading as="h1" before={copy.forgotTitle} accent="" className="mt-4 text-4xl font-semibold leading-[1.08]" />
      <p className="mt-3 text-sm leading-6 text-muted">{copy.forgotLead}</p>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <div>
          <label htmlFor="forgot-email" className="field-label">
            {copy.email}
          </label>
          <input
            id="forgot-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            className="input"
          />
        </div>
        {error ? <AuthAlert tone="error">{error}</AuthAlert> : null}
        {success ? <AuthAlert tone="success">{success}</AuthAlert> : null}
        <button type="submit" disabled={busy} className="btn-primary w-full disabled:opacity-60">
          {copy.forgotSubmit}
        </button>
      </form>
      <p className="mt-5 text-sm">
        <Link href="/login" className="font-semibold text-ink">
          {copy.backToLogin}
        </Link>
      </p>
    </AuthShell>
  );
}
