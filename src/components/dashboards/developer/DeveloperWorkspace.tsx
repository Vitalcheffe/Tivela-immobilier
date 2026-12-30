'use client';

import { useMemo, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { WorkspaceShell } from '@/components/workspace-os/WorkspaceShell';
import { OsChecklist, OsEmpty } from '@/components/workspace-os/primitives';
import { osCopy } from '@/components/workspace-os/copy';
import { AbsorptionBar } from './AbsorptionBar';
import { BrokerPool } from './BrokerPool';
import { developerCopy } from './copy';
import { InvestorLeads } from './InvestorLeads';
import type { DashLocale } from './locale';
import { ProgramForm } from './ProgramForm';
import { useDeveloperLeads, useDeveloperPrograms } from './api';
import type { DisplayCurrency } from './model';
import { UnitMatrix } from './UnitMatrix';
import { FeasibilityPanel } from './FeasibilityPanel';
import { MarketBoard } from '@/components/workspace-os/MarketBoard';
import { NextAction } from '@/components/workspace-os/NextAction';
import { ScenarioLab } from '@/components/workspace-os/ScenarioLab';

type Station = 'home' | 'matrix' | 'brokers' | 'leads';

export function DeveloperWorkspace({ locale }: { locale: DashLocale }) {
  const copy = developerCopy(locale);
  const os = osCopy(locale);
  const load = useDeveloperPrograms();
  const leadsLoad = useDeveloperLeads();
  const [programId, setProgramId] = useState<string | null>(null);
  const [currency, setCurrency] = useState<DisplayCurrency>('MAD');
  const [station, setStation] = useState<Station>('home');

  const programs = load.data;
  const program = useMemo(
    () => programs.find((p) => p.id === programId) ?? programs[0] ?? null,
    [programs, programId]
  );
  const empty = !load.loading && programs.length === 0;
  const signedOut = load.auth === 'signed-out' || leadsLoad.auth === 'signed-out';

  const notices = [
    ...(programs.length > 0
      ? [{ id: 'programs', title: copy.project, body: `${programs.length} · ${copy.unitsTotal}` }]
      : []),
    ...(leadsLoad.leads.length > 0
      ? [{ id: 'leads', title: copy.leadsTitle, body: String(leadsLoad.leads.length) }]
      : [])
  ];

  return (
    <WorkspaceShell
      locale={locale}
      roleLabel={os.developer}
      activeId={station}
      notices={notices}
      nav={[
        { id: 'home', label: os.dashboard, onSelect: () => setStation('home') },
        { id: 'matrix', label: os.programs, onSelect: () => setStation('matrix') },
        { id: 'brokers', label: os.team, onSelect: () => setStation('brokers') },
        { id: 'leads', label: os.leads, onSelect: () => setStation('leads') }
      ]}
    >
      <h1 className="tivela-os-title">
        {copy.workspaceTitle} <em>{copy.workspaceAccent}</em>
      </h1>
      <div className="mb-4">
        <NextAction
          title={empty || signedOut ? copy.ctaCreate : copy.ctaMatrix}
          cta={signedOut ? copy.signInCta : empty ? copy.ctaCreate : copy.ctaMatrix}
          href={signedOut ? `/${locale}/login` : undefined}
          onClick={
            signedOut
              ? undefined
              : () => {
                  if (empty) document.getElementById('dev-create')?.scrollIntoView({ behavior: 'smooth' });
                  else setStation('matrix');
                }
          }
        />
      </div>

      {load.loading ? <p className="tivela-os-lead">{copy.loadingPrograms}</p> : null}

      {signedOut ? (
        <OsEmpty
          kicker={copy.signInTitle}
          title={copy.signInTitle}
          body={copy.signInLead}
          action={
            <Link href="/login" className="tivela-os-btn tivela-os-btn-ink">
              {copy.signInCta}
            </Link>
          }
        />
      ) : null}

      {!signedOut && empty ? (
        <div className="tivela-os-grid" style={{ gridTemplateColumns: '1.2fr 0.8fr' }}>
          <div id="dev-create">
            <ProgramForm locale={locale} onCreated={() => load.refetch?.()} />
          </div>
          <OsChecklist
            title={os.onboarding}
            items={[
              { id: 'create', label: copy.ctaCreate, done: false, onClick: () => document.getElementById('dev-create')?.scrollIntoView({ behavior: 'smooth' }) },
              { id: 'matrix', label: copy.s2, done: false },
              { id: 'leads', label: copy.s4, done: false }
            ]}
          />
        </div>
      ) : null}

      {!signedOut && !empty ? (
        <div className="tivela-os-grid">
          {station === 'home' ? <MarketBoard locale={locale} /> : null}
          {station === 'home' ? <ScenarioLab locale={locale} /> : null}
          {station === 'home' ? <FeasibilityPanel locale={locale} program={program} /> : null}
          {station === 'home' ? (
            <AbsorptionBar
              locale={locale}
              programs={programs}
              programId={program?.id ?? null}
              onProgram={(id) => {
                setProgramId(id);
                const next = programs.find((p) => p.id === id);
                if (next?.currency) setCurrency(next.currency);
              }}
              currency={currency}
              onCurrency={setCurrency}
            />
          ) : null}
          {station === 'home' || station === 'matrix' ? (
            <div id="dev-matrix">
              <UnitMatrix locale={locale} program={program} currency={currency} />
            </div>
          ) : null}
          {station === 'home' || station === 'brokers' ? (
            <div id="dev-brokers">
              <BrokerPool locale={locale} />
            </div>
          ) : null}
          {station === 'home' || station === 'leads' ? (
            <div id="dev-leads">
              <InvestorLeads locale={locale} program={program} leads={leadsLoad.leads} loading={leadsLoad.loading} />
            </div>
          ) : null}
          <ProgramForm locale={locale} collapsible onCreated={() => load.refetch?.()} />
        </div>
      ) : null}
    </WorkspaceShell>
  );
}
