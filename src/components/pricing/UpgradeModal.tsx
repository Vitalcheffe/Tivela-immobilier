'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocale } from 'next-intl';
import { X } from 'lucide-react';
import { PRICING_COPY } from '@/components/pricing/copy';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import {
  asPricingLocale,
  billedMad,
  formatPlanAmount,
  getPlan,
  isPricingCurrency,
  type BillingInterval,
  type PlanId,
  type PricingCurrency
} from '@/lib/pricing';
import { createEventId, getMetaBrowserIds, trackMetaEvent } from '@/lib/meta/pixel';

export interface UpgradeIntent {
  plan: PlanId;
  interval: BillingInterval;
  currency: PricingCurrency;
  consult?: boolean;
}

interface CheckoutIntentResponse {
  ok: boolean;
  confirmationId?: string;
  whatsappUrl?: string;
  paymentUrl?: string | null;
  error?: string;
}

export function UpgradeModal({
  open,
  intent,
  onClose
}: {
  open: boolean;
  intent: UpgradeIntent | null;
  onClose: () => void;
}) {
  const locale = asPricingLocale(useLocale());
  const copy = PRICING_COPY[locale];
  const { rates } = useCurrency();
  const titleId = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CheckoutIntentResponse | null>(null);
  const [mounted, setMounted] = useState(false);
  const checkoutEventId = useRef<string | null>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) {
      setBusy(false);
      setError(null);
      setResult(null);
      checkoutEventId.current = null;
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!mounted || !open || !intent) return null;

  const plan = getPlan(intent.plan);
  const planCopy = copy.plans[intent.plan];
  const amountMad = billedMad(plan, intent.interval);
  const currency = isPricingCurrency(intent.currency) ? intent.currency : 'MAD';

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!intent) return;
    const form = event.currentTarget;
    const fd = new FormData(form);
    const payload = {
      plan: intent.plan,
      interval: intent.interval,
      currency,
      name: String(fd.get('name') ?? '').trim(),
      company: String(fd.get('company') ?? '').trim(),
      email: String(fd.get('email') ?? '').trim(),
      phone: String(fd.get('phone') ?? '').trim(),
      locale
    };

    setBusy(true);
    setError(null);

    if (!checkoutEventId.current) {
      checkoutEventId.current = createEventId('InitiateCheckout', intent.plan);
    }
    const eventId = checkoutEventId.current;
    trackMetaEvent(
      'InitiateCheckout',
      {
        content_name: intent.plan,
        content_category: intent.interval,
        value: amountMad,
        currency: 'MAD'
      },
      { eventId }
    );

    try {
      const response = await fetch('/api/billing/checkout-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, eventId, ...getMetaBrowserIds() })
      });
      const data = (await response.json()) as CheckoutIntentResponse;
      if (!response.ok || !data.ok) {
        setError(copy.error);
        return;
      }
      trackMetaEvent('Lead', {
        content_name: intent.plan,
        value: amountMad,
        currency: 'MAD'
      });
      setResult(data);
    } catch {
      setError(copy.error);
    } finally {
      setBusy(false);
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-ink/40 p-4 sm:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-lg rounded-card border border-line bg-white p-6 shadow-lift"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">{planCopy.name}</p>
            <h2 id={titleId} className="mt-2 text-2xl font-semibold tracking-tight">
              {result ? copy.successTitle : copy.modalTitle}
            </h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-full border border-line p-2" aria-label={copy.close}>
            <X size={16} />
          </button>
        </div>

        {result ? (
          <div className="mt-5 space-y-4">
            <p className="text-sm leading-relaxed text-muted">{copy.successLead}</p>
            <p className="text-sm tabular-nums text-ink">
              {planCopy.name}
              {intent.consult ? '' : ` · ${formatPlanAmount(amountMad, currency, locale, rates)}`}
              {result.confirmationId ? ` · ${result.confirmationId}` : ''}
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              {result.paymentUrl ? (
                <a href={result.paymentUrl} className="btn-primary" target="_blank" rel="noopener noreferrer">
                  {copy.payNow}
                </a>
              ) : null}
              {result.whatsappUrl ? (
                <a href={result.whatsappUrl} className="btn-secondary" target="_blank" rel="noopener noreferrer">
                  {copy.whatsapp}
                </a>
              ) : null}
            </div>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-5 space-y-4">
            <p className="text-sm leading-relaxed text-muted">{copy.modalLead}</p>
            {intent.consult ? (
              <p className="text-sm leading-relaxed text-muted">{copy.modalLead}</p>
            ) : (
              <p className="text-lg font-semibold tabular-nums">
                {formatPlanAmount(amountMad, currency, locale, rates)}
                <span className="ms-2 text-sm font-medium text-muted">
                  {plan.subscription ? (intent.interval === 'annual' ? copy.billedAnnual : copy.perMonth) : copy.oneShot}
                </span>
              </p>
            )}
            <div>
              <label className="field-label" htmlFor="upgrade-name">
                {copy.name}
              </label>
              <input id="upgrade-name" name="name" required minLength={2} maxLength={120} className="input" autoComplete="name" />
            </div>
            <div>
              <label className="field-label" htmlFor="upgrade-company">
                {copy.company}
              </label>
              <input id="upgrade-company" name="company" maxLength={160} className="input" autoComplete="organization" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="field-label" htmlFor="upgrade-email">
                  {copy.email}
                </label>
                <input id="upgrade-email" name="email" type="email" required maxLength={160} className="input" autoComplete="email" />
              </div>
              <div>
                <label className="field-label" htmlFor="upgrade-phone">
                  {copy.phone}
                </label>
                <input id="upgrade-phone" name="phone" type="tel" required minLength={6} maxLength={30} className="input" autoComplete="tel" />
              </div>
            </div>
            {error ? <p className="text-sm text-red-700">{error}</p> : null}
            <button type="submit" disabled={busy} className="btn-primary w-full disabled:opacity-50">
              {busy ? copy.submitting : copy.submit}
            </button>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}
