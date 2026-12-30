'use client';

import { useEffect, useMemo, useState } from 'react';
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
import { KpiCounter } from '@/components/workspace-os/charts';
import { OsChecklist } from '@/components/workspace-os/primitives';
import { osCopy } from '@/components/workspace-os/copy';
import { MarketBoard } from '@/components/workspace-os/MarketBoard';
import { ScenarioLab } from '@/components/workspace-os/ScenarioLab';
import { NextAction } from '@/components/workspace-os/NextAction';
import { NetProceeds } from './NetProceeds';
import { ListingStudio } from '@/components/workspace-os/ListingStudio';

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
      setStep(4);
    } else {
      document.getElementById('owner-notary')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  return (
    <OwnerChrome locale={locale}>
      <main>
        <div className="max-w-3xl">
          <h1 className="tivela-os-title">
            {copy.workspaceTitle} <em>{copy.workspaceAccent}</em>
          </h1>
        </div>
        <div className="mt-6">
          <NextAction
            title={mandateAccepted ? (locale === 'en' ? 'Prepare the visit file' : 'Préparer le dossier de visite') : locale === 'en' ? 'Price the sale' : 'Estimer la vente'}
            cta={pitchesLoad.pitches.length === 0 ? (locale === 'en' ? 'Publish a brief' : 'Publier un brief') : locale === 'en' ? 'Review proposals' : 'Voir les propositions'}
            href={pitchesLoad.pitches.length === 0 ? `/${locale}/vendre-express` : undefined}
            onClick={pitchesLoad.pitches.length === 0 ? undefined : () => document.getElementById('owner-pitches')?.scrollIntoView({ behavior: 'smooth' })}
          />
        </div>
        <div className="tivela-os-grid mt-6" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
          <div className="tivela-os-panel">
            <KpiCounter label={copy.workspaceAccent} value={String(pitchesLoad.pitches.length)} hint="propositions reçues" />
          </div>
          <div className="tivela-os-panel">
            <KpiCounter label="Mandat" value={mandateAccepted ? '1' : '0'} hint="acceptation réelle" />
          </div>
        </div>
        {pitchesLoad.pitches.length === 0 ? (
          <div className="mt-4">
            <OsChecklist
              title={osCopy(locale).onboarding}
              items={[
                { id: 'estimate', label: locale === 'en' ? 'Estimate the property' : locale === 'ar' ? 'تقدير العقار' : 'Estimer le bien', done: true },
                { id: 'sell', label: locale === 'en' ? 'Publish a sale brief' : locale === 'ar' ? 'نشر موجز البيع' : 'Publier un brief de vente', done: false, href: '/vendre-express' },
                { id: 'login', label: osCopy(locale).login, done: false, href: '/login' }
              ]}
            />
          </div>
        ) : null}

        <div className="mt-6">
          <NetProceeds locale={locale} asking={runOwnerEstimate(estimateInput).mid} />
        </div>
        <div className="mt-6">
          <ListingStudio locale={locale} role="owner" />
        </div>
        <div className="mt-6">
          <ScenarioLab locale={locale} />
        </div>
        <div className="mt-6">
          <MarketBoard locale={locale} />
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
              loading={pitchesLoad.loading}
            />
          </div>
          <div id="owner-buyers">
            <BuyerActivity locale={locale} />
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
