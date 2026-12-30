'use client';

import { useState } from 'react';
import { useLocale } from 'next-intl';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Briefcase, Building2, Home, Landmark, Users } from 'lucide-react';
import { Link, useRouter } from '@/i18n/navigation';
import { MixedHeading } from '@/components/ui/MixedHeading';
import { EDITORIAL_EASE } from '@/components/motion/ease';
import { authCopy } from './copy';
import { AuthAlert } from './AuthAlert';
import { AuthShell } from './AuthShell';
import { PasswordField } from './PasswordField';
import { persistAuthSession, workspacePath } from './session';
import { AUTH_ROLES, isProfessionalRole, type AuthRole } from './roles';
import { getBrowserSupabase, isBrowserSupabaseConfigured, isValidEmail, mapAuthError } from './supabase-browser';
import { syncLiveProfile } from './sync-profile';

const ROLE_ICONS: Record<AuthRole, typeof Home> = {
  buyer: Home,
  seller: Landmark,
  agent: Briefcase,
  agency_owner: Users,
  developer: Building2
};

export function SignupFlow() {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const copy = authCopy(locale);
  const router = useRouter();
  const demo = !isBrowserSupabaseConfigured();
  const [step, setStep] = useState<1 | 2>(1);
  const [role, setRole] = useState<AuthRole | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [city, setCity] = useState('');
  const [organization, setOrganization] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const professional = role ? isProfessionalRole(role) : false;
  const orgLabel = role === 'developer' ? copy.company : copy.agency;
  const orgPlaceholder = role === 'developer' ? copy.companyPlaceholder : copy.agencyPlaceholder;
  function goAccount() {
    if (!role) {
      setError(copy.chooseRole);
      return;
    }
    setError(null);
    setStep(2);
  }

  function validate() {
    const next: Record<string, string> = {};
    if (!fullName.trim()) next.fullName = copy.required;
    if (!email.trim()) next.email = copy.required;
    else if (!isValidEmail(email)) next.email = copy.invalidEmail;
    if (!password) next.password = copy.required;
    else if (password.length < 8) next.password = copy.passwordShort;
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  }

  async function finish(selected: AuthRole, message: string, mode: 'live' | 'demo') {
    persistAuthSession({
      role: selected,
      fullName: fullName.trim(),
      email: email.trim(),
      city: city || undefined,
      organization: organization.trim() || undefined,
      mode
    });
    setSuccess(message);
    window.setTimeout(() => router.replace(workspacePath(selected)), 700);
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!role) {
      setStep(1);
      setError(copy.chooseRole);
      return;
    }
    setError(null);
    setSuccess(null);
    if (!validate()) return;
    setBusy(true);
    try {
      const supabase = getBrowserSupabase();
      if (!supabase) {
        await finish(role, copy.demoSignup, 'demo');
        return;
      }
      const { data, error: authError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            role,
            full_name: fullName.trim(),
            city: city || null,
            agency_name: organization.trim() || null
          },
          emailRedirectTo: `${window.location.origin}/${locale}/auth/callback?next=/${locale}/workspace`
        }
      });
      if (authError) {
        setError(mapAuthError(authError.message, copy.errors));
        return;
      }
      if (data.session && data.user?.email_confirmed_at) {
        const synced = await syncLiveProfile(data.session.access_token);
        if (!synced) {
          setError(copy.errors.generic);
          return;
        }
        await finish(synced.role, copy.signupSuccess, 'live');
        return;
      }
      router.replace(`/confirm-email?email=${encodeURIComponent(email.trim())}`);
    } catch {
      setError(copy.errors.generic);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell>
      <div className="mb-4 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
        <span className={step === 1 ? 'text-ink' : ''}>01 {copy.stepRole}</span>
        <span className="h-px flex-1 bg-line" />
        <span className={step === 2 ? 'text-ink' : ''}>02 {copy.stepAccount}</span>
      </div>

      {demo ? (
        <div className="mb-4">
          <AuthAlert tone="info">{copy.demoBanner}</AuthAlert>
        </div>
      ) : null}

      <AnimatePresence mode="wait">
        {step === 1 ? (
          <motion.div
            key="role"
            initial={{ opacity: 0, x: locale === 'ar' ? 16 : -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: locale === 'ar' ? -16 : 16 }}
            transition={{ duration: 0.38, ease: EDITORIAL_EASE }}
          >
            <span className="pill-mint">{copy.signupEyebrow}</span>
            <MixedHeading
              as="h1"
              before={copy.signupBefore}
              accent={copy.signupAccent}
              after={copy.signupAfter}
              className="mt-3 text-4xl font-semibold leading-[1.08] md:text-[2.45rem]"
            />
            <p className="mt-2 text-sm leading-6 text-muted">{copy.signupLead}</p>

            <div className="mt-5 grid gap-2">
              {AUTH_ROLES.map((item, index) => {
                const Icon = ROLE_ICONS[item];
                const selected = role === item;
                return (
                  <motion.button
                    key={item}
                    type="button"
                    onClick={() => {
                      setRole(item);
                      setError(null);
                    }}
                    aria-pressed={selected}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.05, ease: EDITORIAL_EASE }}
                    className={`flex items-center gap-3 rounded-[22px] border px-3.5 py-3 text-start transition-all ${
                      selected
                        ? 'border-cobalt bg-white shadow-lift'
                        : 'border-transparent bg-white/80 shadow-card hover:-translate-y-0.5 hover:shadow-lift'
                    }`}
                  >
                    <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${selected ? 'bg-cobalt text-white' : 'bg-canvas text-ink'}`}>
                      <Icon size={18} />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold">{copy.roles[item].title}</span>
                      <span className="mt-0.5 block text-xs text-muted">{copy.roles[item].value}</span>
                    </span>
                  </motion.button>
                );
              })}
            </div>

            {error ? (
              <div className="mt-4">
                <AuthAlert tone="error">{error}</AuthAlert>
              </div>
            ) : null}

            <button type="button" onClick={goAccount} className="btn-primary mt-5 w-full">
              {copy.continue}
              <ArrowRight size={16} className={locale === 'ar' ? 'rotate-180' : ''} />
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="account"
            onSubmit={onSubmit}
            initial={{ opacity: 0, x: locale === 'ar' ? -16 : 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: locale === 'ar' ? 16 : -16 }}
            transition={{ duration: 0.38, ease: EDITORIAL_EASE }}
            className="space-y-4"
          >
            <span className="pill-peach">{role ? copy.roles[role].title : copy.stepAccount}</span>
            <MixedHeading
              as="h1"
              before={copy.accountBefore}
              accent={copy.accountAccent}
              after={copy.accountAfter}
              className="mt-4 text-4xl font-semibold leading-[1.08] md:text-[2.7rem]"
            />
            <p className="mt-3 text-sm leading-6 text-muted">{copy.accountLead}</p>

            <div>
              <label htmlFor="signup-name" className="field-label">
                {copy.fullName}
              </label>
              <input
                id="signup-name"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                autoComplete="name"
                className="input"
              />
              {fieldErrors.fullName ? <p className="mt-1.5 text-xs text-red-700">{fieldErrors.fullName}</p> : null}
            </div>

            <div>
              <label htmlFor="signup-email" className="field-label">
                {copy.email}
              </label>
              <input
                id="signup-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                className="input"
              />
              {fieldErrors.email ? <p className="mt-1.5 text-xs text-red-700">{fieldErrors.email}</p> : null}
            </div>

            <PasswordField
              id="signup-password"
              label={copy.password}
              value={password}
              onChange={setPassword}
              autoComplete="new-password"
              showLabel={copy.showPassword}
              hideLabel={copy.hidePassword}
              error={fieldErrors.password}
            />

            <div>
              <label htmlFor="signup-city" className="field-label">
                {copy.city}
              </label>
              <select id="signup-city" value={city} onChange={(event) => setCity(event.target.value)} className="input">
                <option value="">{copy.cityPlaceholder}</option>
                {copy.cities.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            {professional ? (
              <div>
                <label htmlFor="signup-org" className="field-label">
                  {orgLabel}
                </label>
                <input
                  id="signup-org"
                  value={organization}
                  onChange={(event) => setOrganization(event.target.value)}
                  placeholder={orgPlaceholder}
                  className="input"
                />
              </div>
            ) : null}

            {error ? <AuthAlert tone="error">{error}</AuthAlert> : null}
            {success ? <AuthAlert tone="success">{success}</AuthAlert> : null}

            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <button type="button" onClick={() => setStep(1)} className="btn-secondary sm:w-auto">
                {copy.backStep}
              </button>
              <button type="submit" disabled={busy} className="btn-primary flex-1 disabled:opacity-60">
                {copy.submitSignup}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <p className="mt-4 text-sm text-muted">
        {copy.hasAccount}{' '}
        <Link href="/login" className="font-semibold text-ink hover:text-cobalt">
          {copy.signIn}
        </Link>
      </p>
    </AuthShell>
  );
}
