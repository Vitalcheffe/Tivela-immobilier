'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useLocale } from 'next-intl';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Mail } from 'lucide-react';
import { Link, useRouter } from '@/i18n/navigation';
import { MixedHeading } from '@/components/ui/MixedHeading';
import { EDITORIAL_EASE } from '@/components/motion/ease';
import { authCopy } from './copy';
import { AuthAlert } from './AuthAlert';
import { AuthShell } from './AuthShell';
import { PasswordField } from './PasswordField';
import { persistAuthSession, readStoredAuthRole, workspacePath } from './session';
import { getBrowserSupabase, isBrowserSupabaseConfigured, isValidEmail, mapAuthError } from './supabase-browser';
import { syncLiveProfile } from './sync-profile';

export function LoginForm() {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const copy = authCopy(locale);
  const router = useRouter();
  const searchParams = useSearchParams();
  const demo = !isBrowserSupabaseConfigured();
  const [mode, setMode] = useState<'password' | 'magic'>('password');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  useEffect(() => {
    if (searchParams.get('error') === 'auth_callback') setError(copy.errors.callback);
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    void supabase.auth.getSession().then(async ({ data }) => {
      if (!data.session) return;
      if (!data.session.user.email_confirmed_at) {
        router.replace(`/confirm-email?email=${encodeURIComponent(data.session.user.email ?? '')}`);
        return;
      }
      const synced = await syncLiveProfile(data.session.access_token);
      if (!synced) return;
      router.replace(workspacePath(synced.role));
    });
  }, [router, searchParams, copy.errors.callback]);

  function validate(requirePassword: boolean) {
    const next: { email?: string; password?: string } = {};
    if (!email.trim()) next.email = copy.required;
    else if (!isValidEmail(email)) next.email = copy.invalidEmail;
    if (requirePassword) {
      if (!password) next.password = copy.required;
      else if (password.length < 8) next.password = copy.passwordShort;
    }
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  }

  async function enterWorkspace(role = readStoredAuthRole(), message: string) {
    persistAuthSession({
      role: role ?? 'buyer',
      email: email.trim(),
      mode: demo ? 'demo' : 'live'
    });
    setSuccess(message);
    window.setTimeout(() => router.replace(workspacePath(role ?? 'buyer')), 650);
  }

  async function onPasswordSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    if (!validate(true)) return;
    setBusy(true);
    try {
      const supabase = getBrowserSupabase();
      if (!supabase) {
        await enterWorkspace(readStoredAuthRole() ?? 'buyer', copy.demoLogin);
        return;
      }
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
      });
      if (authError) {
        const mapped = mapAuthError(authError.message, copy.errors);
        setError(mapped);
        if (mapped === copy.errors.emailNotConfirmed) {
          router.replace(`/confirm-email?email=${encodeURIComponent(email.trim())}`);
        }
        return;
      }
      if (data.user && !data.user.email_confirmed_at) {
        router.replace(`/confirm-email?email=${encodeURIComponent(email.trim())}`);
        return;
      }
      const synced = data.session?.access_token ? await syncLiveProfile(data.session.access_token) : null;
      if (!synced) {
        setError(copy.errors.generic);
        return;
      }
      const role = synced.role;
      persistAuthSession({
        role,
        email: data.user?.email ?? email.trim(),
        fullName: typeof data.user?.user_metadata?.full_name === 'string' ? data.user.user_metadata.full_name : undefined,
        mode: 'live'
      });
      setSuccess(copy.loginSuccess);
      router.replace(workspacePath(role));
    } catch {
      setError(copy.errors.generic);
    } finally {
      setBusy(false);
    }
  }

  async function onMagicSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    if (!validate(false)) return;
    setBusy(true);
    try {
      const supabase = getBrowserSupabase();
      if (!supabase) {
        setError(copy.errors.magicUnavailable);
        return;
      }
      const { error: authError } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: { emailRedirectTo: `${window.location.origin}/${locale}/auth/callback?next=/${locale}/workspace` }
      });
      if (authError) {
        setError(mapAuthError(authError.message, copy.errors));
        return;
      }
      setSuccess(copy.magicSent);
    } catch {
      setError(copy.errors.generic);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
      >
        <span className="pill-lilac">{copy.loginEyebrow}</span>
        <MixedHeading
          as="h1"
          before={copy.loginBefore}
          accent={copy.loginAccent}
          after={copy.loginAfter}
          className="mt-4 text-4xl font-semibold leading-[1.08] md:text-[2.7rem]"
        />
        <p className="mt-3 text-sm leading-6 text-muted">{copy.loginLead}</p>
      </motion.div>

      {demo ? (
        <div className="mt-6">
          <AuthAlert tone="info">{copy.demoBanner}</AuthAlert>
        </div>
      ) : null}

      <AnimatePresence mode="wait">
        <motion.form
          key={mode}
          onSubmit={mode === 'password' ? onPasswordSubmit : onMagicSubmit}
          className="mt-8 space-y-4"
          initial={{ opacity: 0, x: locale === 'ar' ? -12 : 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: locale === 'ar' ? 12 : -12 }}
          transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
        >
          <div>
            <label htmlFor="login-email" className="field-label">
              {copy.email}
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              className="input"
              aria-invalid={Boolean(fieldErrors.email)}
            />
            {fieldErrors.email ? <p className="mt-1.5 text-xs text-red-700">{fieldErrors.email}</p> : null}
          </div>

          {mode === 'password' ? (
            <PasswordField
              id="login-password"
              label={copy.password}
              value={password}
              onChange={setPassword}
              autoComplete="current-password"
              showLabel={copy.showPassword}
              hideLabel={copy.hidePassword}
              error={fieldErrors.password}
            />
          ) : (
            <p className="text-sm leading-6 text-muted">{copy.magicLinkLead}</p>
          )}

          {error ? <AuthAlert tone="error">{error}</AuthAlert> : null}
          {success ? <AuthAlert tone="success">{success}</AuthAlert> : null}

          <button type="submit" disabled={busy} className="btn-primary w-full disabled:opacity-60">
            {mode === 'password' ? copy.submitLogin : copy.sendMagic}
            {mode === 'password' ? <ArrowRight size={16} className={locale === 'ar' ? 'rotate-180' : ''} /> : <Mail size={16} />}
          </button>
        </motion.form>
      </AnimatePresence>

      <div className="mt-5 flex flex-col gap-3 text-sm">
        <button
          type="button"
          onClick={() => {
            setMode((current) => (current === 'password' ? 'magic' : 'password'));
            setError(null);
            setSuccess(null);
            setFieldErrors({});
          }}
          className="inline-flex min-h-11 items-center text-start font-medium text-cobalt hover:text-cobalt-deep"
        >
          {mode === 'password' ? copy.magicLink : copy.usePassword}
        </button>
        <Link href="/forgot-password" className="inline-flex min-h-11 items-center text-start font-medium text-cobalt hover:text-cobalt-deep">
          {copy.forgotLink}
        </Link>
        <p className="text-muted">
          {copy.noAccount}{' '}
          <Link href="/signup" className="font-semibold text-ink hover:text-cobalt">
            {copy.createAccount}
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
