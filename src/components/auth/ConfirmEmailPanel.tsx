'use client';

import { useState } from 'react';
import { useLocale } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { Link } from '@/i18n/navigation';
import { MixedHeading } from '@/components/ui/MixedHeading';
import { authCopy } from './copy';
import { AuthAlert } from './AuthAlert';
import { AuthShell } from './AuthShell';
import { getBrowserSupabase, isValidEmail } from './supabase-browser';

export function ConfirmEmailPanel() {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const copy = authCopy(locale);
  const params = useSearchParams();
  const initial = params.get('email') ?? '';
  const [email, setEmail] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function resend() {
    setError(null);
    setSuccess(null);
    if (!isValidEmail(email)) {
      setError(copy.invalidEmail);
      return;
    }
    const supabase = getBrowserSupabase();
    if (!supabase) {
      setError(copy.errors.generic);
      return;
    }
    setBusy(true);
    try {
      const { error: resendError } = await supabase.auth.resend({
        type: 'signup',
        email: email.trim(),
        options: { emailRedirectTo: `${window.location.origin}/${locale}/auth/callback?next=/${locale}/workspace` }
      });
      if (resendError) {
        setError(copy.errors.rateLimit);
        return;
      }
      setSuccess(copy.confirmResent);
    } catch {
      setError(copy.errors.generic);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell>
      <span className="pill-mint">{copy.confirmEyebrow}</span>
      <MixedHeading as="h1" before={copy.confirmTitle} accent="" className="mt-4 text-4xl font-semibold leading-[1.08]" />
      <p className="mt-3 text-sm leading-6 text-muted">{copy.confirmLead}</p>
      <div className="mt-8 space-y-4">
        <div>
          <label htmlFor="confirm-email" className="field-label">
            {copy.email}
          </label>
          <input
            id="confirm-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            className="input"
          />
        </div>
        {error ? <AuthAlert tone="error">{error}</AuthAlert> : null}
        {success ? <AuthAlert tone="success">{success}</AuthAlert> : null}
        <button type="button" onClick={resend} disabled={busy} className="btn-primary w-full disabled:opacity-60">
          {copy.confirmResend}
        </button>
        <p className="text-sm">
          <Link href="/login" className="font-semibold text-ink">
            {copy.backToLogin}
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
