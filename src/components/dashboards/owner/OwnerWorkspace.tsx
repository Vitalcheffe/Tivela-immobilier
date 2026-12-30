'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { acceptOwnerPitch, persistPitchDecision, readPitchDecision, useOwnerPitches } from './api';
import { BuyerActivity } from './BuyerActivity';
import { ownerCopy } from './copy';
import type { DashLocale } from './locale';
import {
  DEFAULT_ESTIMATE,
  NOTARY_DOCS,
  recommendedStrategy,
  runOwnerEstimate,
  type NotaryDocId,
  type OwnerEstimateInput,
  type OwnerStep,
  type PitchDecision,
  type SaleStrategy
} from './model';
import { NotaryPanel } from './NotaryPanel';
import { OwnerChrome } from './OwnerChrome';
import { PitchComparator } from './PitchComparator';
import { SellingTracker } from './SellingTracker';
import { SmartEstimateAnchor } from './SmartEstimateAnchor';

const EMPTY_DOCS: Record<NotaryDocId, boolean> = {
  titre: false,
  mandat: false,
  kyc: false,
  compromis: false,
  acte: false
};

export function OwnerWorkspace({ locale }: { locale: DashLocale }) {
  const copy = ownerCopy(locale);
  const pitchesLoad = useOwnerPitches();
  const [step, setStep] = useState<OwnerStep>(1);
  const [estimateInput, setEstimateInput] = useState<OwnerEstimateInput>(DEFAULT_ESTIMATE);
  const [strategy, setStrategy] = useState<SaleStrategy>(() => recommendedStrategy(runOwnerEstimate(DEFAULT_ESTIMATE)));
  const [decisions, setDecisions] = useState<Record<string, PitchDecision>>({});
  const [confirmed, setConfirmed] = useState<Record<string, boolean>>({});
  const [docs, setDocs] = useState<Record<NotaryDocId, boolean>>(EMPTY_DOCS);

  useEffect(() => {
    const saved = readPitchDecision();
    if (!saved || saved.decision !== 'accepted') return;
    setDecisions((prev) => {
      const next = { ...prev, [saved.id]: 'accepted' as PitchDecision };
      for (const pitch of pitchesLoad.pitches) {
        if (pitch.id !== saved.id) next[pitch.id] = 'declined';
      }
      return next;
    });
    setDocs((prev) => ({ ...prev, mandat: true }));
  }, [pitchesLoad.pitches]);

  const mandateAccepted = useMemo(() => Object.values(decisions).includes('accepted'), [decisions]);

  async function accept(id: string) {
    await acceptOwnerPitch(id);
    persistPitchDecision(id, 'accepted');
    setDecisions(() => {
      const next: Record<string, PitchDecision> = { [id]: 'accepted' };
      for (const pitch of pitchesLoad.pitches) {
        if (pitch.id !== id) next[pitch.id] = 'declined';
      }
      return next;
    });
    setDocs((prev) => ({ ...prev, mandat: true }));
    setStep(3);
  }

  function primary() {
    if (step === 1) setStep(2);
    else if (step === 2) {
      const el = document.getElementById('owner-pitches');
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (mandateAccepted) setStep(3);
    } else if (step === 3) {
      const el = document.getElementById('owner-buyers');
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (Object.values(confirmed).some(Boolean)) setStep(4);
    } else {
      document.getElementById('owner-notary')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  return (
    <OwnerChrome locale={locale}>
      <main className="mx-auto max-w-[1180px] px-4 py-8 md:px-6 md:py-10">
        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#736E66]">{copy.eyebrow}</p>
            <h1 className="mt-3 font-display text-4xl tracking-tight text-[#111111] md:text-5xl">
              {copy.workspaceTitle} <em className="font-editorial text-[#111111]">{copy.workspaceAccent}</em>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#736E66] md:text-base">{copy.workspaceLead}</p>
            <p className="mt-3 text-xs text-[#736E66]">{copy.demoNote}</p>
          </div>
          <div className="relative h-44 overflow-hidden rounded-[28px] border border-[#E7E3DC] md:h-52">
            <Image src="/media/editorial/villa-white-pool.jpg" alt={copy.listingLabel} fill className="object-cover" sizes="(min-width: 1024px) 420px, 100vw" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#111111]/70 to-transparent p-4 text-white">
              <p className="text-sm font-semibold">{copy.listingLabel}</p>
              <p className="text-xs text-white/80">{copy.listingMeta}</p>
            </div>
          </div>
        </div>

        <div className="mt-8">
          <SellingTracker locale={locale} step={step} mandateAccepted={mandateAccepted} onStep={setStep} onPrimary={primary} />
        </div>

        <div className="mt-6 grid gap-6">
          <div id="owner-estimate">
            <SmartEstimateAnchor
              locale={locale}
              value={estimateInput}
              onChange={setEstimateInput}
              strategy={strategy}
              onStrategy={setStrategy}
            />
          </div>
          <div id="owner-pitches">
            <PitchComparator
              locale={locale}
              pitches={pitchesLoad.pitches}
              decisions={decisions}
              onAccept={accept}
              source={pitchesLoad.source}
            />
          </div>
          <div id="owner-buyers">
            <BuyerActivity
              locale={locale}
              confirmed={confirmed}
              onConfirm={(id) => {
                setConfirmed((prev) => ({ ...prev, [id]: true }));
                setStep(4);
              }}
            />
          </div>
          <div id="owner-notary">
            <NotaryPanel
              locale={locale}
              docs={docs}
              onToggle={(id) => setDocs((prev) => ({ ...prev, [id]: !prev[id] }))}
            />
          </div>
        </div>
        <p className="sr-only">{NOTARY_DOCS.join(',')}</p>
      </main>
    </OwnerChrome>
  );
}
