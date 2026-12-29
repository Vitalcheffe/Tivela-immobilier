'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  DOCUMENT_LABELS,
  PIPELINE_STAGES,
  estimatedCommission,
  loc,
  type CommissionSplit,
  type DealDocument,
  type DealStage,
  type WorkspaceDeal
} from '@/lib/workspace-demo';
import { tWorkspace } from './copy';
import { InitialsBadge, Money, StatusPill, formatDay } from './workspace-ui';

function rebalance(split: CommissionSplit, key: keyof CommissionSplit, next: number): CommissionSplit {
  const clamped = Math.max(0, Math.min(100, Math.round(next)));
  const others = (Object.keys(split) as (keyof CommissionSplit)[]).filter((k) => k !== key);
  const remain = 100 - clamped;
  const prevOthers = others.reduce((sum, k) => sum + split[k], 0) || 1;
  const first = Math.round((split[others[0]] / prevOthers) * remain);
  return {
    ...split,
    [key]: clamped,
    [others[0]]: first,
    [others[1]]: remain - first
  };
}

export function DealDetailDrawer({
  deal,
  locale,
  onClose,
  onMove,
  onPatch,
  onUpgrade
}: {
  deal: WorkspaceDeal | null;
  locale: string;
  onClose: () => void;
  onMove: (id: string, stage: DealStage) => void;
  onPatch: (id: string, patch: Partial<WorkspaceDeal>) => void;
  onUpgrade?: () => void;
}) {
  const copy = tWorkspace(locale);
  const [unlocked, setUnlocked] = useState(false);
  const [split, setSplit] = useState<CommissionSplit>({ agent: 55, tivela: 20, agency: 25 });
  const [docs, setDocs] = useState<DealDocument[]>([]);

  useEffect(() => {
    if (!deal) return;
    setUnlocked(window.sessionStorage.getItem(`tivela-unlocked-${deal.id}`) === '1');
    setSplit(deal.split);
    setDocs(deal.documents);
    // Reset local drawer state only when opening another deal.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deal?.id]);

  useEffect(() => {
    if (!deal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [deal, onClose]);

  const commission = deal ? estimatedCommission(deal) : 0;
  const shares = useMemo(
    () => ({
      agent: Math.round((commission * split.agent) / 100),
      tivela: Math.round((commission * split.tivela) / 100),
      agency: Math.round((commission * split.agency) / 100)
    }),
    [commission, split]
  );

  return (
    <AnimatePresence>
      {deal ? (
        <motion.div
          className="fixed inset-0 z-[80] flex justify-end bg-[#0A0A0A]/25"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="deal-drawer-title"
            className="flex h-full w-full max-w-[440px] flex-col border-s border-[#E7E5E4] bg-white shadow-[0_24px_80px_-32px_rgba(10,10,10,0.45)]"
            initial={{ x: locale === 'ar' ? -32 : 32, opacity: 0.6 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: locale === 'ar' ? -24 : 24, opacity: 0 }}
            transition={{ type: 'tween', duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#E7E5E4] px-5 py-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-500">#{deal.id}</p>
                <h2 id="deal-drawer-title" className="mt-1 text-xl font-semibold tracking-tight text-[#0A0A0A]">
                  {loc(deal.title, locale)}
                </h2>
                <p className="mt-1 text-sm text-stone-500">
                  {deal.zone} · {deal.city}
                </p>
              </div>
              <button type="button" className="rounded-full border border-[#E7E5E4] px-3 py-1.5 text-xs font-medium" onClick={onClose}>
                {copy.close}
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <Money amount={deal.price} currency={deal.currency} locale={locale} className="text-2xl font-semibold text-[#0A0A0A]" />
                  <p className="mt-1 text-xs text-stone-500">
                    {copy.commission}{' '}
                    <Money amount={commission} currency={deal.currency} locale={locale} className="font-medium text-[#0A0A0A]" />
                  </p>
                </div>
                <StatusPill tone={deal.urgency === 'high' ? 'amber' : 'slate'}>
                  {copy.match} {deal.matchScore}
                </StatusPill>
              </div>

              <label className="block">
                <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-500">{copy.moveTo}</span>
                <select
                  className="w-full rounded-lg border border-[#E7E5E4] bg-[#FAFAFA] px-3 py-2 text-sm"
                  value={deal.stage}
                  onChange={(e) => onMove(deal.id, e.target.value as DealStage)}
                >
                  {PIPELINE_STAGES.map((stage) => (
                    <option key={stage.id} value={stage.id}>
                      {loc(stage.label, locale)}
                    </option>
                  ))}
                </select>
              </label>

              <section>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-500">{copy.timeline}</h3>
                <ol className="mt-3 space-y-3">
                  {deal.timeline.map((event) => (
                    <li key={`${event.at}-${event.label.fr}`} className="flex gap-3">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0A0A0A]" />
                      <div>
                        <p className="text-sm text-[#0A0A0A]">{loc(event.label, locale)}</p>
                        <p className="text-xs tabular-nums text-stone-500">{formatDay(event.at, locale)}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>

              {[
                { key: 'buyer', party: deal.buyer, label: copy.buyer },
                { key: 'seller', party: deal.seller, label: copy.seller }
              ].map(({ key, party, label }) => (
                <section key={key} className="rounded-2xl border border-[#E7E5E4] bg-[#FAFAFA] p-4">
                  <div className="flex items-center gap-3">
                    <InitialsBadge initials={party.initials} />
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-500">{label}</p>
                      <p className="font-medium text-[#0A0A0A]">{party.name}</p>
                      <p className="text-xs text-stone-500">
                        {party.city} · {loc(party.profile, locale)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 rounded-xl border border-[#E7E5E4] bg-white px-3 py-2.5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-500">
                      {unlocked && deal.mandateAccepted ? copy.unlocked : copy.masked}
                    </p>
                    <p className="mt-1 font-medium tabular-nums text-[#0A0A0A]">
                      {unlocked && deal.mandateAccepted ? party.phoneFull : party.phoneMasked}
                    </p>
                    {deal.mandateAccepted ? (
                      <button
                        type="button"
                        className="mt-2 text-xs font-semibold text-emerald-800 underline-offset-2 hover:underline"
                        onClick={() => {
                          setUnlocked(true);
                          window.sessionStorage.setItem(`tivela-unlocked-${deal.id}`, '1');
                        }}
                      >
                        {unlocked ? copy.unlocked : copy.unlock}
                      </button>
                    ) : (
                      <div className="mt-2 space-y-2">
                        <p className="text-xs text-amber-800">{copy.lockedHint}</p>
                        {onUpgrade ? (
                          <button
                            type="button"
                            onClick={onUpgrade}
                            className="text-xs font-semibold text-[#0A0A0A] underline-offset-2 hover:underline"
                          >
                            {copy.upgradeLead}
                          </button>
                        ) : null}
                      </div>
                    )}
                  </div>
                </section>
              ))}

              <section>
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-500">{copy.split}</h3>
                  <p className="text-xs text-stone-500">
                    {copy.totalCommission}{' '}
                    <Money amount={commission} currency={deal.currency} locale={locale} className="font-semibold text-[#0A0A0A]" />
                  </p>
                </div>
                <div className="mt-3 space-y-3">
                  {(
                    [
                      ['agent', copy.agentShare, shares.agent],
                      ['tivela', copy.tivelaShare, shares.tivela],
                      ['agency', copy.agencyShare, shares.agency]
                    ] as const
                  ).map(([key, label, amount]) => (
                    <label key={key} className="block">
                      <div className="mb-1 flex items-center justify-between text-sm">
                        <span>{label}</span>
                        <span className="tabular-nums text-stone-600">
                          {split[key]}% · <Money amount={amount} currency={deal.currency} locale={locale} />
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={split[key]}
                        onChange={(e) => {
                          const next = rebalance(split, key, Number(e.target.value));
                          setSplit(next);
                          onPatch(deal.id, { split: next });
                        }}
                        className="w-full accent-[#0A0A0A]"
                      />
                    </label>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-500">{copy.documents}</h3>
                <ul className="mt-3 space-y-2">
                  {docs.map((doc) => (
                    <li key={doc.id}>
                      <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#E7E5E4] px-3 py-2.5 text-sm hover:bg-[#FAFAFA]">
                        <span>{loc(DOCUMENT_LABELS[doc.id], locale)}</span>
                        <input
                          type="checkbox"
                          checked={doc.done}
                          onChange={() => {
                            const next = docs.map((d) => (d.id === doc.id ? { ...d, done: !d.done } : d));
                            setDocs(next);
                            onPatch(deal.id, { documents: next });
                          }}
                          className="h-4 w-4 accent-[#0A0A0A]"
                        />
                      </label>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </motion.aside>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
