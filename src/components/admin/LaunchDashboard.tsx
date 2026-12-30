'use client';

import { useEffect, useState } from 'react';
import { SegmentedProgress } from '@/components/workspace-os/charts';
import type { CommandSnapshot } from './command-center-model';

const KEY = 'tivela-admin-targets';

interface Targets {
  listings: number;
  partners: number;
  leads: number;
}

const DEFAULTS: Targets = { listings: 20, partners: 8, leads: 40 };

export function LaunchDashboard({ snapshot }: { snapshot: CommandSnapshot }) {
  const [targets, setTargets] = useState<Targets>(DEFAULTS);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Targets;
      if (parsed && typeof parsed.listings === 'number') setTargets(parsed);
    } catch {
      /* local targets */
    }
  }, []);

  function save(next: Targets) {
    setTargets(next);
    window.localStorage.setItem(KEY, JSON.stringify(next));
  }

  const listings = snapshot.properties.filter((property) => !property.is_demo).length;
  const partners = snapshot.agencies.length;
  const leads = snapshot.leads.length;
  const applications = snapshot.leads.filter((lead) => /agence|agency|promoteur|developer|partner|partenaire/i.test(`${lead.source} ${lead.interest ?? ''}`)).length;

  return (
    <section className="tivela-os-panel">
      <h2 className="tivela-os-bento-title">Launch</h2>
      <div className="tivela-os-lab-kpis">
        <Meter label="Biens réels" value={listings} target={targets.listings} onTarget={(listingsTarget) => save({ ...targets, listings: listingsTarget })} />
        <Meter label="Agences" value={partners} target={targets.partners} onTarget={(partnersTarget) => save({ ...targets, partners: partnersTarget })} />
        <Meter label="Leads" value={leads} target={targets.leads} onTarget={(leadsTarget) => save({ ...targets, leads: leadsTarget })} />
        <article>
          <p className="tivela-os-kicker">Candidatures partenaires</p>
          <p className="tivela-os-kpi">{applications}</p>
        </article>
      </div>
    </section>
  );
}

function Meter({
  label,
  value,
  target,
  onTarget
}: {
  label: string;
  value: number;
  target: number;
  onTarget: (value: number) => void;
}) {
  const pct = target > 0 ? Math.min(100, Math.round((value / target) * 100)) : 0;
  return (
    <article>
      <p className="tivela-os-kicker">{label}</p>
      <p className="tivela-os-kpi">
        {value}
        <span> / {target}</span>
      </p>
      <SegmentedProgress filled={Math.round(pct / 10)} total={10} tone="cobalt" />
      <input className="tivela-os-input" style={{ marginTop: 8 }} type="number" min={1} value={target} onChange={(e) => onTarget(Number(e.target.value) || 1)} />
    </article>
  );
}
