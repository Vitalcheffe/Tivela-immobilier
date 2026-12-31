'use client';

import { useCallback, useEffect, useState } from 'react';
import { developerCopy } from './copy';
import type { DashLocale } from './locale';
import { DevCard, DevEyebrow, DevPill } from './ui';
import { authedFetch } from '@/lib/workspace-api';
import { formatCompact } from './locale';

/* ------------------------------------------------------------------ */
/* Encaissements : l'échéancier réel de chaque réservation confirmée.  */
/* Un paiement se marque en un tap ; les retards passent en rouge      */
/* automatiquement à la lecture. Zéro montant inventé : tout vient de  */
/* la base (prix du lot × plan de paiement du projet).                 */
/* ------------------------------------------------------------------ */

interface PaymentStepRow {
  id: string;
  step_index: number;
  label: string;
  pct: number;
  amount: number;
  currency: string;
  due_date: string | null;
  status: 'pending' | 'paid' | 'late';
  paid_at: string | null;
}

interface PaymentBuyerRow {
  reservationId: string;
  buyerName: string;
  buyerEmail: string | null;
  lotCode: string;
  reservationStatus: string;
  totalAmount: number;
  currency: string;
  paidAmount: number;
  pendingAmount: number;
  lateAmount: number;
  steps: PaymentStepRow[];
}

interface PaymentsState {
  buyers: PaymentBuyerRow[];
  collected: number;
  pending: number;
  late: number;
  currency: string;
}

export function PaymentTrackingDesk({ locale, projectId }: { locale: DashLocale; projectId: string }) {
  const copy = developerCopy(locale);
  const [state, setState] = useState<PaymentsState | null>(null);
  const [busyStep, setBusyStep] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await authedFetch(`/api/workspace/programmes/${projectId}/payments`);
    if (!res || !res.ok) return;
    const data = (await res.json()) as PaymentsState;
    setState(data);
  }, [projectId]);

  useEffect(() => {
    void load();
  }, [load]);

  async function toggleStep(step: PaymentStepRow, paid: boolean) {
    setBusyStep(step.id);
    const res = await authedFetch(`/api/workspace/programmes/${projectId}/payments`, {
      method: 'PATCH',
      body: JSON.stringify({ stepId: step.id, paid })
    });
    if (res && res.ok) await load();
    setBusyStep(null);
  }

  if (!state) return null;
  if (state.buyers.length === 0) {
    return (
      <DevCard>
        <DevEyebrow>{copy.paymentsEyebrow}</DevEyebrow>
        <h2 className="mt-2 font-display text-2xl tracking-tight md:text-3xl">{copy.paymentsTitle}</h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#736E66]">{copy.paymentsEmpty}</p>
      </DevCard>
    );
  }

  const kpis: { label: string; value: string; tone: 'slate' | 'emerald' | 'ink' }[] = [
    { label: copy.paymentsCollected, value: formatCompact(state.collected, state.currency, locale), tone: 'emerald' },
    { label: copy.paymentsPending, value: formatCompact(state.pending, state.currency, locale), tone: 'slate' },
    { label: copy.paymentsLate, value: formatCompact(state.late, state.currency, locale), tone: state.late > 0 ? 'ink' : 'slate' }
  ];

  return (
    <DevCard>
      <DevEyebrow>{copy.paymentsEyebrow}</DevEyebrow>
      <h2 className="mt-2 font-display text-2xl tracking-tight md:text-3xl">{copy.paymentsTitle}</h2>

      <dl className="mt-4 grid gap-3 sm:grid-cols-3">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-2xl border border-[#E7E3DC] bg-[#FAF9F6] p-4">
            <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#736E66]">{kpi.label}</dt>
            <dd className="mt-1 font-display text-xl tabular-nums tracking-tight">{kpi.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-5 grid gap-4">
        {state.buyers.map((buyer) => (
          <article key={buyer.reservationId} className="rounded-[24px] border border-[#E7E3DC] bg-[#FAF9F6] p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold">
                  {buyer.buyerName} <span className="text-[#736E66]">· {copy.paymentsLot} {buyer.lotCode}</span>
                </h3>
                <p className="mt-0.5 text-xs text-[#736E66] tabular-nums">
                  {copy.paymentsTotal} {formatCompact(buyer.totalAmount, buyer.currency, locale)} ·{' '}
                  <span className="font-semibold text-[#2A7A4F]">{formatCompact(buyer.paidAmount, buyer.currency, locale)}</span>{' '}
                  {copy.paymentsPaidLabel}
                  {buyer.lateAmount > 0 ? (
                    <>
                      {' '}· <span className="font-semibold text-[#9C3D2E]">{formatCompact(buyer.lateAmount, buyer.currency, locale)}</span>{' '}
                      {copy.paymentsLateLabel}
                    </>
                  ) : null}
                </p>
              </div>
              {buyer.reservationStatus !== 'confirmed' ? <DevPill>{copy.paymentsOption}</DevPill> : null}
            </div>

            <ul className="mt-3 divide-y divide-[#E7E3DC]">
              {buyer.steps.map((step) => {
                const due = step.due_date ? new Date(step.due_date) : null;
                const dueLabel = due
                  ? new Intl.DateTimeFormat(locale === 'ar' ? 'ar-MA-u-nu-latn' : locale === 'en' ? 'en-GB' : 'fr-FR', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    }).format(due)
                  : null;
                return (
                  <li key={step.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold">
                        {step.step_index + 1}. {step.label}{' '}
                        <span className="font-normal text-[#736E66]">({Math.round(Number(step.pct))}%)</span>
                      </p>
                      <p className="mt-0.5 text-xs tabular-nums text-[#736E66]">
                        {formatCompact(step.amount, step.currency, locale)}
                        {dueLabel ? ` · ${copy.paymentsDue} ${dueLabel}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {step.status === 'paid' ? (
                        <DevPill tone="emerald">{copy.paymentsPaidPill}</DevPill>
                      ) : step.status === 'late' ? (
                        <DevPill tone="ink">{copy.paymentsLatePill}</DevPill>
                      ) : (
                        <DevPill>{copy.paymentsPendingPill}</DevPill>
                      )}
                      <button
                        type="button"
                        onClick={() => void toggleStep(step, step.status !== 'paid')}
                        disabled={busyStep === step.id}
                        className={`min-h-11 rounded-full border px-4 text-xs font-semibold disabled:opacity-40 ${
                          step.status === 'paid'
                            ? 'border-[#E7E3DC] bg-white text-[#736E66]'
                            : 'border-[#111111] bg-[#111111] text-white'
                        }`}
                      >
                        {step.status === 'paid' ? copy.paymentsUnmark : copy.paymentsMark}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </article>
        ))}
      </div>
    </DevCard>
  );
}
