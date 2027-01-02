'use client';

import { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import type { ZoneMedian } from '@/lib/data';
import { authedFetch } from '@/lib/workspace-api';
import { FINANCE_RATES } from '@/lib/constants';
import { buyerCopy } from './copy';
import { asBuyerLocale, type BuyerHub, type BuyerTypology, HUBS, type Localized } from './model';

/* ------------------------------------------------------------------ */
/* Wizard d'activation acheteur (spec §1) : plein écran, 3 questions   */
/* skippables — Où, Quoi, Combien — puis l'écran « Voici votre        */
/* espace » qui montre la valeur déjà reçue : médianes des quartiers  */
/* choisis, alerte activée, profil sauvegardé. Zéro donnée inventée : */
/* les médianes viennent du référentiel, l'alerte de saved_searches.  */
/* ------------------------------------------------------------------ */

const WIZARD_SEEN_KEY = 'tivela-buyer-wizard-seen';
const CRITERIA_KEY = 'tivela-buyer-criteria';

type BudgetMode = 'total' | 'monthly';

interface WizardState {
  city: BuyerHub | null;
  zoneSlugs: string[];
  typology: BuyerTypology | null;
  invest: boolean | null;
  budgetMode: BudgetMode;
  budgetTotal: string;
  monthly: string;
  down: string;
}

const INITIAL: WizardState = {
  city: null,
  zoneSlugs: [],
  typology: null,
  invest: null,
  budgetMode: 'total',
  budgetTotal: '',
  monthly: '',
  down: ''
};

/** Valeur actuelle d'une assurance-vie mensuelle (annuité) : capital empruntable. */
function loanFromMonthly(monthly: number, annualRate: number, years = 20): number {
  if (monthly <= 0) return 0;
  const r = annualRate / 12;
  const n = years * 12;
  return (monthly * (1 - Math.pow(1 + r, -n))) / r;
}

export function ActivationWizard({ locale, zones }: { locale: string; zones: ZoneMedian[] }) {
  const lang = asBuyerLocale(locale);
  const copy = buyerCopy(locale);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0); // 0 où · 1 quoi · 2 combien · 3 voici
  const [state, setState] = useState<WizardState>(INITIAL);
  const [alertSaved, setAlertSaved] = useState(false);

  // Déjà vu ? On ne ressaie pas le wizard à chaque visite.
  useEffect(() => {
    try {
      if (!window.localStorage.getItem(WIZARD_SEEN_KEY)) setOpen(true);
    } catch {
      /* stockage indisponible : le wizard reste fermé, sans erreur */
    }
  }, []);

  const cityZones = useMemo(
    () =>
      state.city
        ? zones
            .filter((z) => z.city === state.city)
            .sort((a, b) => b.sampleCount - a.sampleCount)
            .slice(0, 8)
        : [],
    [zones, state.city]
  );

  const selectedZones = useMemo(() => zones.filter((z) => state.zoneSlugs.includes(z.slug)), [zones, state.zoneSlugs]);

  const currency: 'MAD' | 'AED' = state.city === 'dubai' || state.city === 'abu-dhabi' || state.city === 'ras-al-khaimah' || state.city === 'sharjah' ? 'AED' : 'MAD';

  /** Budget dérivé du mode mensualité : apport + capital empruntable (indicatif). */
  const derivedBudget = useMemo(() => {
    const monthly = Number(state.monthly.replace(/[^\d]/g, ''));
    const down = Number(state.down.replace(/[^\d]/g, ''));
    if (state.budgetMode !== 'monthly' || (!monthly && !down)) return 0;
    return Math.round(down + loanFromMonthly(monthly, FINANCE_RATES[currency]));
  }, [state.budgetMode, state.monthly, state.down, currency]);

  const budget = state.budgetMode === 'total' ? Number(state.budgetTotal.replace(/[^\d]/g, '')) : derivedBudget;

  function patch(next: Partial<WizardState>) {
    setState((prev) => ({ ...prev, ...next }));
  }

  function close() {
    try {
      window.localStorage.setItem(WIZARD_SEEN_KEY, new Date().toISOString());
    } catch {
      /* stockage indisponible */
    }
    setOpen(false);
  }

  /** Écran « Voici votre espace » : alerte réelle + profil sauvegardé. */
  async function finish() {
    // Tout skippé : rien à montrer ni à activer, on referme simplement.
    if (!state.city && !state.typology && budget <= 0) {
      close();
      return;
    }
    const criteria = {
      intent: state.invest ? 'yield' : 'residence',
      hubs: state.city ? [state.city] : [],
      budgetMax: budget > 0 ? budget : 0,
      budgetCurrency: currency,
      typology: state.typology ?? 'all'
    };
    try {
      window.localStorage.setItem(CRITERIA_KEY, JSON.stringify(criteria));
      window.localStorage.setItem(WIZARD_SEEN_KEY, new Date().toISOString());
    } catch {
      /* stockage indisponible */
    }
    // L'espace derrière le wizard se règle immédiatement (sans rechargement).
    window.dispatchEvent(new CustomEvent('tivela:buyer-criteria', { detail: criteria }));
    // Alerte serveur réelle (e-mail dès qu'un bien publié correspond).
    if (state.city && !alertSaved) {
      const res = await authedFetch('/api/workspace/searches', {
        method: 'POST',
        body: JSON.stringify({
          city: state.city,
          category: state.typology === 'villa' || state.typology === 'penthouse' ? state.typology : undefined,
          max_price: budget > 0 ? budget : undefined,
          currency: budget > 0 ? currency : undefined
        })
      });
      if (res && res.ok) setAlertSaved(true);
      // L'étape « activer une alerte » de la checklist est désormais réelle.
      void authedFetch('/api/workspace/onboarding', {
        method: 'POST',
        body: JSON.stringify({ step: 'activate_alert', done: true })
      }).catch(() => undefined);
    }
    setStep(3);
  }

  if (!open) return null;

  const numFmt = new Intl.NumberFormat(lang === 'ar' ? 'ar-MA-u-nu-latn' : lang === 'en' ? 'en-GB' : 'fr-FR');
  const steps = [copy.wizardStepWhere, copy.wizardStepWhat, copy.wizardStepHowMuch];

  return (
    <div className="fixed inset-0 z-[80] overflow-y-auto bg-[#FAF9F6] text-[#111111]" role="dialog" aria-modal="true" aria-label={copy.wizardTitle}>
      <div className="mx-auto flex min-h-full max-w-2xl flex-col px-4 py-8 md:px-8">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#736E66]">
            {step < 3 ? `0${step + 1} / 03 · ${steps[step]}` : copy.wizardVoici}
          </p>
          <button type="button" onClick={close} className="grid min-h-11 min-w-11 place-items-center rounded-full border border-[#E7E3DC] text-sm" aria-label={copy.wizardSkip}>
            <X size={14} aria-hidden />
          </button>
        </div>

        {step === 0 ? (
          <div className="mt-8">
            <h2 className="font-display text-3xl tracking-tight md:text-4xl">{copy.wizardTitle}</h2>
            <p className="mt-3 text-sm leading-6 text-[#736E66]">{copy.wizardLead}</p>

            <h3 className="mt-8 text-xs font-semibold uppercase tracking-[0.14em] text-[#736E66]">{copy.wizardCity}</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {HUBS.map((hub) => (
                <button
                  key={hub.id}
                  type="button"
                  onClick={() => patch({ city: state.city === hub.id ? null : hub.id, zoneSlugs: [] })}
                  className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium ${
                    state.city === hub.id ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#E7E3DC] bg-white'
                  }`}
                >
                  {hub.label[lang]}
                </button>
              ))}
            </div>

            {cityZones.length > 0 ? (
              <>
                <h3 className="mt-8 text-xs font-semibold uppercase tracking-[0.14em] text-[#736E66]">{copy.wizardZones}</h3>
                <p className="mt-1 text-xs text-[#736E66]">{copy.wizardZonesHint}</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {cityZones.map((zone) => {
                    const picked = state.zoneSlugs.includes(zone.slug);
                    return (
                      <button
                        key={zone.slug}
                        type="button"
                        onClick={() =>
                          patch({ zoneSlugs: picked ? state.zoneSlugs.filter((s) => s !== zone.slug) : [...state.zoneSlugs, zone.slug] })
                        }
                        className={`flex min-h-11 items-center justify-between gap-3 rounded-2xl border px-4 py-2 text-start text-sm ${
                          picked ? 'border-[#111111] bg-white' : 'border-[#E7E3DC] bg-white'
                        }`}
                      >
                        <span className="font-medium">{(zone.name as Localized)[lang]}</span>
                        <span className="whitespace-nowrap text-xs tabular-nums text-[#736E66]">
                          {numFmt.format(Math.round(zone.medianPricePerSqm / 1000))}k {zone.currency}/m²
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            ) : null}
          </div>
        ) : null}

        {step === 1 ? (
          <div className="mt-8">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#736E66]">{copy.wizardUsage}</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {[
                { value: false, label: copy.wizardUsageReside },
                { value: true, label: copy.wizardUsageInvest }
              ].map((option) => (
                <button
                  key={String(option.value)}
                  type="button"
                  onClick={() => patch({ invest: option.value })}
                  className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium ${
                    state.invest === option.value ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#E7E3DC] bg-white'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <h3 className="mt-8 text-xs font-semibold uppercase tracking-[0.14em] text-[#736E66]">{copy.wizardType}</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {(['villa', 'apartment', 'penthouse', 'riad'] as BuyerTypology[]).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => patch({ typology: state.typology === type ? null : type })}
                  className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium ${
                    state.typology === type ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#E7E3DC] bg-white'
                  }`}
                >
                  {{ fr: { villa: 'Villa', apartment: 'Appartement', penthouse: 'Penthouse', riad: 'Riad' }, en: { villa: 'Villa', apartment: 'Apartment', penthouse: 'Penthouse', riad: 'Riad' }, ar: { villa: 'فيلا', apartment: 'شقة', penthouse: 'بنتهاوس', riad: 'رياض' } }[lang][type]}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="mt-8">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#736E66]">{copy.wizardBudgetMode}</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {(['total', 'monthly'] as BudgetMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => patch({ budgetMode: mode })}
                  className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium ${
                    state.budgetMode === mode ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#E7E3DC] bg-white'
                  }`}
                >
                  {mode === 'total' ? copy.wizardBudgetTotal : copy.wizardBudgetMonthly}
                </button>
              ))}
            </div>

            {state.budgetMode === 'total' ? (
              <label className="mt-6 block">
                <span className="field-label">{copy.wizardBudgetTotal} ({currency})</span>
                <input
                  className="input mt-2 text-base"
                  inputMode="numeric"
                  placeholder={copy.wizardBudgetPlaceholder}
                  value={state.budgetTotal}
                  onChange={(event) => patch({ budgetTotal: event.target.value })}
                />
              </label>
            ) : (
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="field-label">{copy.wizardMonthly} ({currency})</span>
                  <input
                    className="input mt-2 text-base"
                    inputMode="numeric"
                    placeholder="8 000"
                    value={state.monthly}
                    onChange={(event) => patch({ monthly: event.target.value })}
                  />
                </label>
                <label className="block">
                  <span className="field-label">{copy.wizardDown} ({currency})</span>
                  <input
                    className="input mt-2 text-base"
                    inputMode="numeric"
                    placeholder="300 000"
                    value={state.down}
                    onChange={(event) => patch({ down: event.target.value })}
                  />
                </label>
              </div>
            )}
            {state.budgetMode === 'monthly' && derivedBudget > 0 ? (
              <p className="mt-4 rounded-2xl bg-white border border-[#E7E3DC] px-4 py-3 text-sm">
                ≈ {numFmt.format(derivedBudget)} {currency}
              </p>
            ) : null}
          </div>
        ) : null}

        {step === 3 ? (
          <div className="mt-8 flex flex-1 flex-col">
            <h2 className="font-display text-3xl tracking-tight md:text-4xl">{copy.wizardVoici}</h2>
            <p className="mt-3 text-sm leading-6 text-[#736E66]">{copy.wizardVoiciLead}</p>

            {alertSaved ? (
              <p className="mt-6 rounded-2xl bg-[#111111] px-4 py-3 text-sm font-medium text-white">{copy.wizardAlertOn}</p>
            ) : null}

            {selectedZones.length > 0 ? (
              <div className="mt-6 grid gap-2 sm:grid-cols-2">
                {selectedZones.map((zone) => (
                  <div key={zone.slug} className="rounded-2xl border border-[#E7E3DC] bg-white px-4 py-3">
                    <p className="text-sm font-semibold">{(zone.name as Localized)[lang]}</p>
                    <p className="mt-1 text-xs tabular-nums text-[#736E66]">
                      {copy.wizardMedian} : {numFmt.format(Math.round(zone.medianPricePerSqm))} {zone.currency}/m²
                    </p>
                  </div>
                ))}
              </div>
            ) : cityZones.length > 0 ? (
              <div className="mt-6 grid gap-2 sm:grid-cols-2">
                {cityZones.slice(0, 4).map((zone) => (
                  <div key={zone.slug} className="rounded-2xl border border-[#E7E3DC] bg-white px-4 py-3">
                    <p className="text-sm font-semibold">{(zone.name as Localized)[lang]}</p>
                    <p className="mt-1 text-xs tabular-nums text-[#736E66]">
                      {copy.wizardMedian} : {numFmt.format(Math.round(zone.medianPricePerSqm))} {zone.currency}/m²
                    </p>
                  </div>
                ))}
              </div>
            ) : null}

            <button type="button" onClick={close} className="mt-8 inline-flex min-h-11 items-center justify-center rounded-full bg-[#111111] px-6 text-sm font-semibold text-white">
              {copy.wizardEnter}
            </button>
          </div>
        ) : null}

        {step < 3 ? (
          <div className="sticky bottom-0 mt-10 flex items-center justify-between gap-3 bg-[#FAF9F6] pb-2 pt-4">
            <button
              type="button"
              onClick={() => (step === 2 ? void finish() : setStep(step + 1))}
              className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] bg-white px-4 text-sm font-medium"
            >
              {copy.wizardSkip}
            </button>
            <button
              type="button"
              onClick={() => (step === 2 ? void finish() : setStep(step + 1))}
              className="inline-flex min-h-11 items-center rounded-full bg-[#111111] px-6 text-sm font-semibold text-white"
            >
              {step === 2 ? copy.wizardDone : copy.wizardNext}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
