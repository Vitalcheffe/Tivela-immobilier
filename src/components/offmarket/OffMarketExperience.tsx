'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { Check, Lock } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { offMarketCopy } from './copy';
import {
  OFF_MARKET_DOSSIERS,
  formatVaultPrice,
  matchesTicket,
  pickText,
  type OffMarketDossier
} from './dossiers';
import type { HubFilter, OffMarketCurrency, OffMarketLocale, TicketFilter } from './locale';
import { ConfidentialDossier } from './ConfidentialDossier';
import { NdaVaultModal, type NdaSubmitPayload } from './NdaVaultModal';
import { readVaultSession, unlockDossier, writeVaultSession, type VaultSession } from './vault';

const CURRENCIES: OffMarketCurrency[] = ['MAD', 'AED', 'EUR'];

export function OffMarketExperience({ locale, catalog = OFF_MARKET_DOSSIERS }: { locale: OffMarketLocale; catalog?: OffMarketDossier[] }) {
  const copy = offMarketCopy(locale);
  const { rates } = useCurrency();
  const [hub, setHub] = useState<HubFilter>('all');
  const [ticket, setTicket] = useState<TicketFilter>('all');
  const [currency, setCurrency] = useState<OffMarketCurrency>('MAD');
  const [session, setSession] = useState<VaultSession | null>(null);
  const [pending, setPending] = useState<OffMarketDossier | null>(null);
  const [openDossier, setOpenDossier] = useState<OffMarketDossier | null>(null);

  useEffect(() => {
    setSession(readVaultSession());
  }, []);

  const dossiers = useMemo(() => {
    return catalog.filter((dossier) => {
      if (hub !== 'all' && dossier.hub !== hub) return false;
      return matchesTicket(dossier, ticket, rates);
    });
  }, [catalog, hub, ticket, rates]);

  function isUnlocked(id: string) {
    return Boolean(session?.unlockedIds.includes(id));
  }

  async function requestAccess(dossier: OffMarketDossier) {
    if (session && isUnlocked(dossier.id)) {
      setOpenDossier(dossier);
      return;
    }
    if (session) {
      const interest = ['Off-market NDA', dossier.slug, session.budgetTier, session.accessId, session.buyerName]
        .join(' · ')
        .slice(0, 600);
      if (!session.phone && !session.email) {
        setPending(dossier);
        return;
      }
      try {
        const res = await fetch('/api/leads', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: session.buyerName,
            phone: session.phone || null,
            email: session.email || null,
            interest,
            interest_property: dossier.slug,
            source: 'concierge'
          })
        });
        if (!res.ok) return;
      } catch {
        return;
      }
      const next = unlockDossier(session, dossier.id);
      writeVaultSession(next);
      setSession(next);
      setOpenDossier(dossier);
      return;
    }
    setPending(dossier);
  }

  async function submitNda(payload: NdaSubmitPayload): Promise<boolean> {
    if (!pending) return false;
    const interest = [
      'Off-market NDA',
      pending.slug,
      payload.budgetTier,
      payload.accessId,
      payload.buyerName
    ]
      .join(' · ')
      .slice(0, 600);

    try {
      const res = await fetch('/api/leads', {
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
      if (!res.ok) return false;
    } catch {
      return false;
    }

    const next: VaultSession = {
      accessId: payload.accessId,
      signedAt: payload.signedAt,
      buyerName: payload.buyerName,
      phone: payload.phone,
      email: payload.email,
      budgetTier: payload.budgetTier,
      unlockedIds: [pending.id]
    };
    writeVaultSession(next);
    setSession(next);
    setOpenDossier(pending);
    setPending(null);
    return true;
  }

  const certs = [
    { title: copy.certMandate, hint: copy.certMandateHint },
    { title: copy.certTitle, hint: copy.certTitleHint },
    { title: copy.certShield, hint: copy.certShieldHint }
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
        {copy.demo ? <p className="mt-4 text-xs leading-relaxed text-[#6B6B6B]">{copy.demo}</p> : null}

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

      <section className="mx-auto max-w-[1180px] px-4 py-8 md:px-6">
        <div className="flex flex-col gap-4 rounded-[24px] border border-[#E7E3DC] bg-white p-4 md:sticky md:top-28 md:z-30 md:flex-row md:items-end md:justify-between md:bg-[#FAF9F6]">
          <FilterGroup
            label={copy.filterHub}
            value={hub}
            onChange={(value) => setHub(value as HubFilter)}
            options={[
              { id: 'all', label: copy.hubAll },
              { id: 'MA', label: copy.hubMa },
              { id: 'AE', label: copy.hubAe }
            ]}
          />
          <FilterGroup
            label={copy.filterTicket}
            value={ticket}
            onChange={(value) => setTicket(value as TicketFilter)}
            options={[
              { id: 'all', label: copy.ticketAll },
              { id: 'core', label: copy.ticketCore },
              { id: 'prime', label: copy.ticketPrime },
              { id: 'trophy', label: copy.ticketTrophy }
            ]}
          />
          <FilterGroup
            label={copy.filterCurrency}
            value={currency}
            onChange={(value) => setCurrency(value as OffMarketCurrency)}
            options={CURRENCIES.map((code) => ({ id: code, label: code }))}
          />
        </div>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#5C5852]">
          {dossiers.length} {copy.results}
        </p>

        {dossiers.length === 0 ? (
          <div className="mt-8 rounded-[24px] border border-[#E7E3DC] bg-white px-5 py-8">
            <p className="text-sm text-[#5C5852]">{copy.empty}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/sell" className="rounded-full bg-[#111111] px-4 py-2 text-sm font-semibold text-white">
                {locale === 'en' ? 'List a property' : locale === 'ar' ? 'انشر عقاراً' : 'Publier un bien'}
              </Link>
              <Link href="/contact" className="rounded-full border border-[#E7E3DC] px-4 py-2 text-sm font-semibold">
                {locale === 'en' ? 'Contact the desk' : locale === 'ar' ? 'مراسلة المكتب' : 'Contacter le desk'}
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {dossiers.map((dossier) => {
              const unlocked = isUnlocked(dossier.id);
              return (
                <article key={dossier.id} className="overflow-hidden rounded-[28px] border border-[#E7E3DC] bg-white">
                  <div className="relative h-52 md:h-60">
                    <Image
                      src={dossier.image}
                      alt={pickText(locale, dossier.title)}
                      fill
                      className="object-cover"
                      sizes="(min-width: 768px) 50vw, 100vw"
                    />
                    <span className="absolute start-3 top-3 rounded-full border border-[#E7E3DC] bg-[#FAF9F6] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#111111]">
                      {dossier.hub === 'MA' ? copy.hubMa : copy.hubAe}
                    </span>
                  </div>
                  <div className="p-5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">
                      {pickText(locale, dossier.city)} · {pickText(locale, dossier.typology)}
                    </p>
                    <h2 className="mt-2 font-display text-2xl tracking-tight text-[#111111]">{pickText(locale, dossier.title)}</h2>
                    <p className="mt-3 text-sm leading-relaxed text-[#5C5852]">{pickText(locale, dossier.teaser)}</p>

                    <dl className="mt-4 grid grid-cols-3 gap-2 text-sm">
                      <div>
                        <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6B6B6B]">{copy.surface}</dt>
                        <dd className="mt-1 font-semibold tabular-nums">
                          {dossier.surfaceMin}–{dossier.surfaceMax} m²
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6B6B6B]">{copy.priceTier}</dt>
                        <dd className="mt-1 font-semibold tabular-nums">
                          {formatVaultPrice(dossier.price, dossier.currency, currency, locale, rates)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6B6B6B]">{copy.yield}</dt>
                        <dd className="mt-1 font-semibold tabular-nums">{dossier.yieldNet.toFixed(1)} %</dd>
                      </div>
                    </dl>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {certs.map((cert) => (
                        <span
                          key={cert.title}
                          className="inline-flex items-center gap-1 rounded-full border border-[#E7E3DC] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#111111]"
                        >
                          <Check size={10} className="text-[#1F7A4D]" />
                          {cert.title}
                        </span>
                      ))}
                    </div>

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
        )}
      </section>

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
        currency={currency}
        dossierTitle={pending ? pickText(locale, pending.title) : ''}
        open={Boolean(pending)}
        onClose={() => setPending(null)}
        onSubmit={submitNda}
      />

      {openDossier && session ? (
        <ConfidentialDossier
          locale={locale}
          currency={currency}
          dossier={openDossier}
          session={session}
          onClose={() => setOpenDossier(null)}
        />
      ) : null}
    </div>
  );
}

function FilterGroup({
  label,
  value,
  onChange,
  options
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { id: string; label: string }[];
}) {
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => onChange(option.id)}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
              value === option.id ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#E7E3DC] bg-[#FAF9F6] text-[#111111]'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
