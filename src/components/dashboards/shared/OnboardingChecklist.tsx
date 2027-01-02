'use client';

import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { authedFetch } from '@/lib/workspace-api';
import { type OnboardingStep } from '@/lib/onboarding';

/* ------------------------------------------------------------------ */
/* Checklist d'activation — la première minute de chaque compte.       */
/* Cinq étapes réelles par rôle (src/lib/onboarding.ts), progression   */
/* persistée en base (/api/workspace/onboarding). Sans session ou pour */
/* un rôle sans étapes, le panneau disparaît : jamais de coques vides. */
/* ------------------------------------------------------------------ */

type Locale = 'fr' | 'en' | 'ar';

const COPY = {
  fr: { title: 'Activez votre espace', done: 'Terminé', todo: 'À faire', all: 'Tout est prêt — bon courage !', resume: 'Reprendre' },
  en: { title: 'Activate your workspace', done: 'Done', todo: 'To do', all: 'All set — good luck!', resume: 'Resume' },
  ar: { title: 'فعّل مساحتك', done: 'منجز', todo: 'قيد الإنجاز', all: 'كل شيء جاهز — بالتوفيق!', resume: 'متابعة' }
} as const;

interface OnboardingState {
  steps: OnboardingStep[];
  completed: string[];
  progressPct: number;
}

export function OnboardingChecklist({ locale, preview = false }: { locale: Locale | string; preview?: boolean }) {
  const lang: Locale = locale === 'ar' ? 'ar' : locale === 'en' ? 'en' : 'fr';
  const copy = COPY[lang];
  const [state, setState] = useState<OnboardingState | null>(preview ? { steps: [], completed: [], progressPct: 0 } : null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (preview) return;
    let alive = true;
    (async () => {
      const res = await authedFetch('/api/workspace/onboarding');
      if (!alive || !res || !res.ok) return;
      const data = (await res.json()) as OnboardingState;
      if (alive && Array.isArray(data.steps) && data.steps.length > 0) setState(data);
    })();
    return () => {
      alive = false;
    };
  }, [preview]);

  if (!state || state.steps.length === 0) return null;

  const done = new Set(state.completed);
  const pct = state.progressPct;
  const nextStep = state.steps.find((step) => !done.has(step.key));

  async function toggle(step: OnboardingStep, nextDone: boolean) {
    if (preview || busy || !state) return;
    setBusy(true);
    const snapshot = state;
    const completed = nextDone
      ? [...state.completed, step.key]
      : state.completed.filter((key) => key !== step.key);
    setState({ steps: state.steps, completed, progressPct: Math.round((completed.length / state.steps.length) * 100) });
    const res = await authedFetch('/api/workspace/onboarding', {
      method: 'POST',
      body: JSON.stringify({ step: step.key, done: nextDone })
    });
    if (!res || !res.ok) setState(snapshot); // échec → retour à l'état serveur
    setBusy(false);
  }

  return (
    <section className="rounded-[28px] border border-[#E7E3DC] bg-white p-5 md:p-6" aria-label={copy.title}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#736E66]">{copy.title}</p>
          <p className="mt-1 font-display text-xl tracking-tight">
            {done.size}/{state.steps.length} · {pct}%
          </p>
        </div>
        {nextStep ? (
          <Link
            href={nextStep.target}
            className="inline-flex min-h-11 items-center rounded-full bg-[#111111] px-5 text-sm font-semibold text-white"
          >
            {copy.resume} · {nextStep.label[lang]}
          </Link>
        ) : (
          <span className="rounded-full bg-[#EAF1EC] px-4 py-2 text-xs font-semibold text-[#2A7A4F]">{copy.all}</span>
        )}
      </div>

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#EFECE5]" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-full bg-[#111111] transition-[width] duration-500" style={{ width: `${pct}%` }} />
      </div>

      <ul className="mt-4 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
        {state.steps.map((step) => {
          const isDone = done.has(step.key);
          return (
            <li key={step.key}>
              <div
                className={`flex h-full items-start gap-3 rounded-2xl border p-3.5 ${
                  isDone ? 'border-[#E7E3DC] bg-[#FAF9F6]' : 'border-[#E7E3DC] bg-white'
                }`}
              >
                <button
                  type="button"
                  onClick={() => void toggle(step, !isDone)}
                  disabled={preview}
                  aria-pressed={isDone}
                  aria-label={`${isDone ? copy.done : copy.todo} — ${step.label[lang]}`}
                  className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg border text-xs font-bold transition-colors ${
                    isDone ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#D8D3C8] bg-white text-transparent hover:border-[#111111]'
                  }`}
                >
                  <Check size={14} aria-hidden />
                </button>
                <div className="min-w-0">
                  <p className={`text-sm font-semibold leading-snug ${isDone ? 'text-[#736E66] line-through' : ''}`}>
                    {step.label[lang]}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#736E66]">{step.hint[lang]}</p>
                  {!preview ? (
                    <Link href={step.target} className="mt-1.5 inline-flex min-h-8 items-center text-xs font-semibold underline underline-offset-4">
                      {step.label[lang]} →
                    </Link>
                  ) : null}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
