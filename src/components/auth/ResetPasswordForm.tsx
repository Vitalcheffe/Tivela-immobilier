'use client';

import { useEffect, useState } from 'react';
import { useLocale } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { MixedHeading } from '@/components/ui/MixedHeading';
import { authCopy } from './copy';
import { AuthAlert } from './AuthAlert';
import { AuthShell } from './AuthShell';
import { PasswordField } from './PasswordField';
import { persistAuthSession, workspacePath } from './session';
import { getBrowserSupabase } from './supabase-browser';
import { syncLiveProfile } from './sync-profile';

export function ResetPasswordForm() {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const copy = authCopy(locale);
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    const supabase = getBrowserSupabase();
    if (!supabase) {
      setError(copy.errors.generic);
      return;
    }
    void supabase.auth.getSession().then(({ data }) => {
      if (!data.session) {
        setError(copy.errors.callback);
        return;
      }
      setReady(true);
    });
  }, [copy.errors.callback, copy.errors.generic]);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    if (password.length < 8) {
      setError(copy.passwordShort);
      return;
    }
    if (password !== confirm) {
      setError(copy.errors.passwordMismatch);
      return;
    }
    const supabase = getBrowserSupabase();
    if (!supabase) {
      setError(copy.errors.generic);
      return;
    }
    setBusy(true);
    try {
      const { data, error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError || !data.user) {
        setError(copy.errors.callback);
        return;
      }
      const session = (await supabase.auth.getSession()).data.session;
      const synced = session?.access_token ? await syncLiveProfile(session.access_token) : null;
      const role = synced?.role ?? 'buyer';
      persistAuthSession({ role, email: data.user.email ?? undefined, mode: 'live' });
      setSuccess(copy.resetSuccess);
      window.setTimeout(() => router.replace(workspacePath(role)), 650);
    } catch {
      setError(copy.errors.generic);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell>
      <span className="pill-lilac">{copy.resetEyebrow}</span>
      <MixedHeading as="h1" before={copy.resetTitle} accent="" className="mt-4 text-4xl font-semibold leading-[1.08]" />
      <p className="mt-3 text-sm leading-6 text-muted">{copy.resetLead}</p>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <PasswordField
          id="reset-password"
          label={copy.password}
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          showLabel={copy.showPassword}
          hideLabel={copy.hidePassword}
        />
        <PasswordField
          id="reset-confirm"
          label={copy.confirmPassword}
          value={confirm}
          onChange={setConfirm}
          autoComplete="new-password"
          showLabel={copy.showPassword}
          hideLabel={copy.hidePassword}
        />
        {error ? <AuthAlert tone="error">{error}</AuthAlert> : null}
        {success ? <AuthAlert tone="success">{success}</AuthAlert> : null}
        <button type="submit" disabled={busy || !ready} className="btn-primary w-full disabled:opacity-60">
          {copy.resetSubmit}
        </button>
      </form>
    </AuthShell>
  );
}
