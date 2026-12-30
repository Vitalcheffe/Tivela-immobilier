'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { Check, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { offMarketCopy } from './copy';
import { formatBudgetTier, pickText } from './tiers';
import type { OffMarketDossier } from './adapter';
import type { BudgetTier, OffMarketLocale } from './locale';
import { ConfidentialDossier } from './ConfidentialDossier';
import { NdaVaultModal, type NdaSubmitPayload } from './NdaVaultModal';
import { createAccessId, readVaultSession, writeVaultSession, type VaultSession } from './vault';

const TIERS: BudgetTier[] = ['core', 'prime', 'trophy'];

export function OffMarketExperience({ locale, dossiers }: { locale: OffMarketLocale; dossiers: OffMarketDossier[] }) {
  const copy = offMarketCopy(locale);
  const [session, setSession] = useState<VaultSession | null>(null);
  const [pending, setPending] = useState<OffMarketDossier | null>(null);
  const [openDossier, setOpenDossier] = useState<OffMarketDossier | null>(null);

  useEffect(() => {
    setSession(readVaultSession());
  }, []);

  /* --- Qualification (coffre vide ou accès à activer) --- */
  const [qName, setQName] = useState('');
  const [qPhone, setQPhone] = useState('');
  const [qEmail, setQEmail] = useState('');
  const [qAccepted, setQAccepted] = useState(false);
  const [qTier, setQTier] = useState<BudgetTier>('prime');
  const [qBusy, setQBusy] = useState(false);
  const [qDone, setQDone] = useState(false);
  const [qError, setQError] = useState('');

  async function submitQualification(e: React.FormEvent) {
    e.preventDefault();
    const name = qName.trim();
    const hasContact = qPhone.trim().length >= 6 || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(qEmail.trim());
    if (name.length < 2 || !qAccepted || !hasContact) {
      setQError(copy.qualifyError);
      return;
    }
    setQError('');
    setQBusy(true);
    const accessId = session?.accessId ?? createAccessId();
    const interest = ['Off-market qualification', qTier, accessId, name].join(' · ').slice(0, 600);
    try {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone: qPhone.trim() || null,
          email: qEmail.trim() || null,
          interest,
          source: 'concierge'
        })
      });
    } catch {
      /* la session NDA reste ouverte même si le desk est hors ligne */
    }
    const next: VaultSession = {
      accessId,
      signedAt: new Date().toISOString(),
      buyerName: name,
      phone: qPhone.trim(),
      email: qEmail.trim(),
      budgetTier: qTier,
      unlockedIds: session?.unlockedIds ?? []
    };
    writeVaultSession(next);
    setSession(next);
    setQBusy(false);
    setQDone(true);
  }

  /* --- Accès à un dossier réel (NDA nominatif) --- */
  function isUnlocked(id: string) {
    return Boolean(session?.unlockedIds.includes(id));
  }

  async function requestAccess(dossier: OffMarketDossier) {
    if (session && isUnlocked(dossier.id)) {
      setOpenDossier(dossier);
      return;
    }
    setPending(dossier);
  }

  async function submitNda(payload: NdaSubmitPayload) {
    if (!pending) return;
    const interest = ['Off-market NDA', pending.slug, payload.budgetTier, payload.accessId, payload.buyerName]
      .join(' · ')
      .slice(0, 600);
    try {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: payload.buyerName,
          phone: payload.phone || null,
          email: payload.email || null,
          interest,
          interest_property: pending.slug,
          source: 'concierge'
        })
      });
    } catch {
      /* unlock localement même si le desk est hors ligne */
    }
    const next: VaultSession = {
      accessId: payload.accessId,
      signedAt: payload.signedAt,
      buyerName: payload.buyerName,
      phone: payload.phone,
      email: payload.email,
      budgetTier: payload.budgetTier,
      unlockedIds: [...(session?.unlockedIds ?? []), pending.id]
    };
    writeVaultSession(next);
    setSession(next);
    setOpenDossier(pending);
    setPending(null);
  }

  const certs = useMemo(
    () => [
      { title: copy.certMandate, hint: copy.certMandateHint },
      { title: copy.certTitle, hint: copy.certTitleHint },
      { title: copy.certShield, hint: copy.certShieldHint }
    ],
    [copy]
  );

  const mechanism = [
    { icon: <ShieldCheck size={16} />, title: copy.vaultS1, hint: copy.vaultS1Hint },
    { icon: <KeyRound size={16} />, title: copy.vaultS2, hint: copy.vaultS2Hint },
    { icon: <Lock size={16} />, title: copy.vaultS3, hint: copy.vaultS3Hint }
  ];

  return (
    <div className="bg-[#FAF9F6] pb-28 text-[#111111] md:pb-16">
      <section className="mx-auto max-w-[1180px] px-4 pb-8 pt-4 md:px-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.eyebrow}</p>
        <h1 className="mt-4 max-w-4xl font-display text-4xl tracking-tight text-[#111111] md:text-6xl">
          {copy.titleBefore} <em className="font-editorial">{copy.titleAccent}</em>
          {copy.titleAfter}
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#5C5852]">{copy.lead}</p>

        <div className="mt-8 grid gap-3 md:grid-cols-3">
          {certs.map((cert) => (
            <div key={cert.title} className="rounded-full border border-[#E7E3DC] bg-white px-4 py-3">
              <p className="flex items-center gap-2 text-sm font-semibold text-[#111111]">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#E8F5EE] text-[#1F7A4D]">
                  <Check size={12} strokeWidth={2.6} />
                </span>
                {cert.title}
              </p>
              <p className="mt-1 ps-7 text-xs text-[#5C5852]">{cert.hint}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1180px] px-4 md:px-6">
        <div className="relative h-56 overflow-hidden rounded-[28px] border border-[#E7E3DC] md:h-[380px]">
          <Image
            src="/media/editorial/villa-pool-white.jpg"
            alt={copy.eyebrow}
            fill
            priority
            className="object-cover"
            sizes="(min-width: 1180px) 1180px, 100vw"
          />
        </div>
      </section>

      {dossiers.length === 0 ? (
        /* Coffre vide — mécanisme réel + qualification, aucune fiche fabriquée. */
        <section className="mx-auto max-w-[1180px] px-4 py-10 md:px-6">
          <div className="grid gap-6 rounded-[28px] border border-[#E7E3DC] bg-white px-6 py-10 md:px-10 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.vaultEyebrow}</p>
              <h2 className={`mt-4 font-display text-3xl tracking-tight md:text-4xl ${locale === 'ar' ? 'leading-[1.35]' : ''}`}>
                {copy.vaultTitle} <em className="font-editorial">{copy.vaultAccent}</em>
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-[#5C5852]">{copy.vaultLead}</p>
              <div className="mt-8 space-y-3">
                {mechanism.map((step) => (
                  <div key={step.title} className="flex items-start gap-4 rounded-[24px] border border-[#E7E3DC] bg-[#FAF9F6] p-5">
                    <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-[#111111] shadow-[inset_0_0_0_1px_#E7E3DC]">
                      {step.icon}
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{step.title}</p>
                      <p className="mt-1 text-sm leading-6 text-[#5C5852]">{step.hint}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[24px] border border-[#E7E3DC] bg-[#FAF9F6] p-5 md:p-6">
              {session ? (
                <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#E7E3DC] bg-white px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1F7A4D]">
                  <ShieldCheck size={13} />
                  {copy.sessionActive} · {session.buyerName}
                </p>
              ) : null}

              {qDone ? (
                <div className="rounded-[20px] border border-[#E7E3DC] bg-white p-5">
                  <div className="flex items-start gap-3">
                    <Check className="mt-0.5 text-[#1F7A4D]" size={18} />
                    <p className="text-sm leading-relaxed">{copy.qualifyDone}</p>
                  </div>
                </div>
              ) : (
                <form onSubmit={submitQualification} className="space-y-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.qualifyEyebrow}</p>
                  <h3 className="font-display text-2xl tracking-tight">
                    {copy.qualifyTitle} <em className="font-editorial">{copy.qualifyAccent}</em>
                  </h3>
                  <p className="text-sm leading-6 text-[#5C5852]">{copy.qualifyLead}</p>
                  <input
                    className="w-full rounded-2xl border border-[#E7E3DC] bg-white px-4 py-3 text-sm outline-none focus:border-[#111111]"
                    value={qName}
                    onChange={(e) => setQName(e.target.value)}
                    placeholder={copy.buyer}
                    autoComplete="name"
                  />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      className="w-full rounded-2xl border border-[#E7E3DC] bg-white px-4 py-3 text-sm outline-none focus:border-[#111111]"
                      value={qPhone}
                      onChange={(e) => setQPhone(e.target.value)}
                      placeholder={copy.phone}
                      autoComplete="tel"
                      inputMode="tel"
                    />
                    <input
                      className="w-full rounded-2xl border border-[#E7E3DC] bg-white px-4 py-3 text-sm outline-none focus:border-[#111111]"
                      value={qEmail}
                      onChange={(e) => setQEmail(e.target.value)}
                      placeholder={copy.email}
                      autoComplete="email"
                      type="email"
                    />
                  </div>
                  <fieldset>
                    <legend className="text-xs font-semibold text-[#5C5852]">{copy.budget}</legend>
                    <div className="mt-2 grid gap-2">
                      {TIERS.map((tier) => (
                        <label
                          key={tier}
                          className={`flex cursor-pointer items-center justify-between rounded-2xl border px-4 py-3 text-sm ${
                            qTier === tier ? 'border-[#111111] bg-white text-[#111111]' : 'border-[#E7E3DC] bg-white/70 text-[#5C5852]'
                          }`}
                        >
                          <span>{formatBudgetTier(tier, 'MAD', locale)}</span>
                          <input
                            type="radio"
                            name="budget"
                            className="accent-[#111111]"
                            checked={qTier === tier}
                            onChange={() => setQTier(tier)}
                          />
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <label className="flex items-start gap-3 text-sm leading-relaxed">
                    <input
                      type="checkbox"
                      className="mt-1 accent-[#111111]"
                      checked={qAccepted}
                      onChange={(e) => setQAccepted(e.target.checked)}
                    />
                    <span>{copy.ndaCheck}</span>
                  </label>
                  {qError ? <p className="text-sm text-[#B42318]">{qError}</p> : null}
                  <button
                    type="submit"
                    disabled={qBusy}
                    className="inline-flex w-full items-center justify-center rounded-full bg-[#111111] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
                  >
                    {qBusy ? copy.qualifySending : copy.qualifySubmit}
                  </button>
                  <p className="text-xs leading-relaxed text-[#6B6B6B]">{copy.qualifyNote}</p>
                </form>
              )}
            </div>
          </div>
        </section>
      ) : (
        /* Dossiers réels — révélation nominative après NDA. */
        <section className="mx-auto max-w-[1180px] px-4 py-8 md:px-6">
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {dossiers.map((dossier) => {
              const unlocked = isUnlocked(dossier.id);
              return (
                <article key={dossier.id} className="overflow-hidden rounded-[28px] border border-[#E7E3DC] bg-white">
                  <div className="p-5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">{dossier.city}</p>
                    <h2 className="mt-2 font-display text-2xl tracking-tight text-[#111111]">{pickText(locale, dossier.title)}</h2>
                    <p className="mt-3 text-sm leading-relaxed text-[#5C5852]">{pickText(locale, dossier.teaser)}</p>
                    <ul className="mt-4 space-y-2">
                      {[copy.lockedAddress, copy.lockedPlans, copy.lockedMotive, copy.lockedComps].map((label) => (
                        <li
                          key={label}
                          className="flex items-center justify-between gap-3 rounded-2xl border border-dashed border-[#D8D2C7] bg-[#FAF9F6] px-3 py-2 text-xs text-[#5C5852]"
                        >
                          <span className="inline-flex items-center gap-2">
                            <Lock size={12} />
                            {label}
                          </span>
                          <span className="font-semibold uppercase tracking-[0.08em] text-[#111111]">
                            {unlocked ? copy.unlocked : copy.confidential}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      onClick={() => requestAccess(dossier)}
                      className="mt-5 inline-flex w-full items-center justify-center rounded-full bg-[#111111] px-5 py-3 text-sm font-semibold text-white"
                    >
                      {unlocked ? copy.openDossier : copy.request}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-[1180px] px-4 py-6 md:px-6">
        <h2 className="font-display text-3xl tracking-tight">{copy.faqTitle}</h2>
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          {copy.faqs.map((faq) => (
            <article key={faq.q} className="rounded-[24px] border border-[#E7E3DC] bg-white p-5">
              <h3 className="text-sm font-semibold text-[#111111]">{faq.q}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5C5852]">{faq.a}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1180px] px-4 pb-16 pt-6 md:px-6">
        <div className="rounded-[28px] border border-[#E7E3DC] bg-white px-6 py-10 md:px-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.sellerEyebrow}</p>
          <h2 className="mt-3 max-w-3xl font-display text-3xl tracking-tight md:text-4xl">{copy.sellerTitle}</h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#5C5852]">{copy.sellerLead}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/vendre-express?mode=off-market"
              className="inline-flex items-center justify-center rounded-full bg-[#111111] px-5 py-3 text-sm font-semibold text-white"
            >
              {copy.sellerExpress}
            </Link>
            <Link
              href="/pour-proprietaires"
              className="inline-flex items-center justify-center rounded-full border border-[#E7E3DC] bg-[#FAF9F6] px-5 py-3 text-sm font-semibold text-[#111111]"
            >
              {copy.sellerOwners}
            </Link>
          </div>
        </div>
      </section>

      <NdaVaultModal
        locale={locale}
        currency="MAD"
        dossierTitle={pending ? pickText(locale, pending.title) : ''}
        open={Boolean(pending)}
        onClose={() => setPending(null)}
        onSubmit={submitNda}
      />

      {openDossier && session ? (
        <ConfidentialDossier
          locale={locale}
          dossier={openDossier}
          session={session}
          onClose={() => setOpenDossier(null)}
        />
      ) : null}
    </div>
  );
}
