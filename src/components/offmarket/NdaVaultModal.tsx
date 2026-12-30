'use client';

import { useEffect, useId, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { offMarketCopy } from './copy';
import { formatBudgetTier } from './dossiers';
import type { BudgetTier, OffMarketCurrency, OffMarketLocale } from './locale';
import { createAccessId } from './vault';

export interface NdaSubmitPayload {
  buyerName: string;
  phone: string;
  email: string;
  budgetTier: BudgetTier;
  accessId: string;
  signedAt: string;
}

export function NdaVaultModal({
  locale,
  currency,
  dossierTitle,
  open,
  onClose,
  onSubmit
}: {
  locale: OffMarketLocale;
  currency: OffMarketCurrency;
  dossierTitle: string;
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: NdaSubmitPayload) => Promise<boolean>;
}) {
  const copy = offMarketCopy(locale);
  const titleId = useId();
  const [buyerName, setBuyerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [signature, setSignature] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [budgetTier, setBudgetTier] = useState<BudgetTier>('prime');
  const [accessId, setAccessId] = useState('');
  const [signedAt, setSignedAt] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setAccessId(createAccessId());
    setSignedAt(new Date().toISOString());
    setBuyerName('');
    setPhone('');
    setEmail('');
    setSignature('');
    setAccepted(false);
    setBudgetTier('prime');
    setError('');
    setBusy(false);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const name = buyerName.trim();
    const signed = signature.trim();
    const hasContact = phone.trim().length >= 6 || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (name.length < 2 || signed.toLowerCase() !== name.toLowerCase() || !accepted || !hasContact) {
      setError(copy.needContact);
      return;
    }
    setBusy(true);
    setError('');
    try {
      const saved = await onSubmit({
        buyerName: name,
        phone: phone.trim(),
        email: email.trim(),
        budgetTier,
        accessId,
        signedAt
      });
      if (!saved) {
        setError(locale === 'en' ? 'The request could not be sent.' : locale === 'ar' ? 'تعذّر إرسال الطلب.' : 'La demande n’a pas pu être envoyée.');
      }
    } finally {
      setBusy(false);
    }
  }

  const tiers: BudgetTier[] = ['core', 'prime', 'trophy'];

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-[#111111]/40 p-0 sm:items-center sm:p-6" role="presentation">
      <button type="button" className="absolute inset-0 cursor-default" aria-label={copy.close} onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 flex max-h-[94vh] w-full max-w-xl flex-col overflow-hidden rounded-t-[28px] border border-[#E7E3DC] bg-[#FAF9F6] sm:rounded-[28px]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E7E3DC] px-5 py-4 sm:px-7">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.modalEyebrow}</p>
            <h2 id={titleId} className="mt-1 font-display text-2xl tracking-tight text-[#111111]">
              {copy.modalTitle} <em className="font-editorial">{copy.modalAccent}</em>
            </h2>
            <p className="mt-1 text-sm text-[#5C5852]">{dossierTitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E7E3DC] bg-white text-[#111111]"
            aria-label={copy.close}
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-5 py-5 sm:px-7">
          <p className="text-sm leading-relaxed text-[#5C5852]">{copy.ndaBody}</p>
          <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">
            {copy.accessId} · {accessId}
          </p>
          <p className="mt-1 text-xs text-[#6B6B6B]">
            {signedAt
              ? new Date(signedAt).toLocaleString(locale === 'ar' ? 'ar-MA' : locale === 'en' ? 'en-GB' : 'fr-MA')
              : '—'}
          </p>

          <label className="mt-5 block text-xs font-semibold text-[#5C5852]">
            {copy.buyer}
            <input
              className="mt-1.5 w-full rounded-2xl border border-[#E7E3DC] bg-white px-4 py-3 text-sm text-[#111111] outline-none focus:border-[#111111]"
              value={buyerName}
              onChange={(event) => setBuyerName(event.target.value)}
              autoComplete="name"
              required
            />
          </label>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-[#5C5852]">
              {copy.phone}
              <input
                className="mt-1.5 w-full rounded-2xl border border-[#E7E3DC] bg-white px-4 py-3 text-sm text-[#111111] outline-none focus:border-[#111111]"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                autoComplete="tel"
                inputMode="tel"
              />
            </label>
            <label className="block text-xs font-semibold text-[#5C5852]">
              {copy.email}
              <input
                className="mt-1.5 w-full rounded-2xl border border-[#E7E3DC] bg-white px-4 py-3 text-sm text-[#111111] outline-none focus:border-[#111111]"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                type="email"
              />
            </label>
          </div>

          <fieldset className="mt-4">
            <legend className="text-xs font-semibold text-[#5C5852]">{copy.budget}</legend>
            <div className="mt-2 grid gap-2">
              {tiers.map((tier) => (
                <label
                  key={tier}
                  className={`flex cursor-pointer items-center justify-between rounded-2xl border px-4 py-3 text-sm ${
                    budgetTier === tier ? 'border-[#111111] bg-white text-[#111111]' : 'border-[#E7E3DC] bg-white/70 text-[#5C5852]'
                  }`}
                >
                  <span>{formatBudgetTier(tier, currency, locale)}</span>
                  <input
                    type="radio"
                    name="budget"
                    className="accent-[#111111]"
                    checked={budgetTier === tier}
                    onChange={() => setBudgetTier(tier)}
                  />
                </label>
              ))}
            </div>
          </fieldset>

          <label className="mt-4 flex items-start gap-3 text-sm leading-relaxed text-[#111111]">
            <input
              type="checkbox"
              className="mt-1 accent-[#111111]"
              checked={accepted}
              onChange={(event) => setAccepted(event.target.checked)}
            />
            <span>{copy.ndaCheck}</span>
          </label>

          <label className="mt-4 block text-xs font-semibold text-[#5C5852]">
            {copy.signature}
            <input
              className="mt-1.5 w-full rounded-2xl border border-[#E7E3DC] bg-white px-4 py-3 font-editorial text-lg text-[#111111] outline-none focus:border-[#111111]"
              value={signature}
              onChange={(event) => setSignature(event.target.value)}
              autoComplete="off"
            />
            <span className="mt-1 block font-sans text-[11px] font-normal text-[#6B6B6B]">{copy.signatureHint}</span>
          </label>

          {error ? <p className="mt-3 text-sm text-[#111111]">{error}</p> : null}

          <button
            type="submit"
            disabled={busy}
            className="mt-5 inline-flex w-full items-center justify-center rounded-full bg-[#111111] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
          >
            {busy ? copy.sending : copy.submit}
          </button>
        </form>
      </div>
    </div>
  );
}
