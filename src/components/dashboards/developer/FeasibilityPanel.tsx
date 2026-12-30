'use client';

import { useMemo, useState } from 'react';
import type { DeveloperProgram } from './model';

export function FeasibilityPanel({ locale, program }: { locale: string; program: DeveloperProgram | null }) {
  const lang = locale === 'en' || locale === 'ar' ? locale : 'fr';
  const [land, setLand] = useState(0);
  const [build, setBuild] = useState(0);
  const [other, setOther] = useState(0);
  const gdv = program?.priceFrom != null ? program.priceFrom * program.unitsTotal : null;
  const cost = land + build + other;
  const margin = gdv != null ? gdv - cost : null;

  const absorption = useMemo(() => {
    if (!program || program.unitsTotal <= 0) return null;
    return (program.unitsSold / program.unitsTotal) * 100;
  }, [program]);

  return (
    <section className="tivela-os-panel">
      <p className="tivela-os-kicker">{lang === 'en' ? 'Feasibility' : 'Faisabilité'}</p>
      <h2 className="tivela-os-title" style={{ fontSize: 26 }}>
        {lang === 'en' ? 'User-entered costs, labelled assumptions' : 'Coûts saisis, hypothèses affichées'}
      </h2>
      <p className="tivela-os-lead">
        Constructibilité non vérifiée tant qu’un document n’est pas fourni. L’absorption affichée est un proxy lots totaux − disponibles, pas une vente confirmée lot par lot.
      </p>
      <div className="tivela-os-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', marginTop: 12 }}>
        <label>
          <span className="tivela-os-kicker">Foncier</span>
          <input className="tivela-os-input" type="number" value={land} onChange={(e) => setLand(Number(e.target.value) || 0)} />
        </label>
        <label>
          <span className="tivela-os-kicker">Construction</span>
          <input className="tivela-os-input" type="number" value={build} onChange={(e) => setBuild(Number(e.target.value) || 0)} />
        </label>
        <label>
          <span className="tivela-os-kicker">Autres</span>
          <input className="tivela-os-input" type="number" value={other} onChange={(e) => setOther(Number(e.target.value) || 0)} />
        </label>
      </div>
      <p className="tivela-os-lead">
        GDV indicatif = prix de départ × lots totaux : {gdv == null ? '—' : gdv.toLocaleString()} · marge indicative : {margin == null ? '—' : margin.toLocaleString()}
      </p>
      <p className="tivela-os-lead">Absorption proxy : {absorption == null ? '—' : `${absorption.toFixed(1)} %`}</p>
    </section>
  );
}
