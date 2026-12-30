'use client';

import { useMemo, useState } from 'react';
import { MOROCCO_FEE_LINES } from '@/components/workspace-os/market-context';

export function NetProceeds({ locale, asking }: { locale: string; asking: number }) {
  const lang = locale === 'en' || locale === 'ar' ? locale : 'fr';
  const [price, setPrice] = useState(asking);
  const [agency, setAgency] = useState(3.5);
  const [stress, setStress] = useState(0);
  const net = useMemo(() => {
    const stressed = Math.round(price * (1 - stress / 100));
    const agencyFee = Math.round(stressed * (agency / 100));
    const other = MOROCCO_FEE_LINES.filter((line) => line.id !== 'agency').reduce((sum, line) => sum + Math.round(stressed * line.rate), 0);
    return { stressed, agencyFee, other, net: stressed - agencyFee - other };
  }, [price, agency, stress]);

  return (
    <section className="tivela-os-panel">
      <h2 className="tivela-os-title" style={{ fontSize: 26 }}>
        {lang === 'en' ? 'Net proceeds' : 'Produit net'}
      </h2>
      <div className="tivela-os-grid" style={{ gridTemplateColumns: '1fr 1fr', marginTop: 12 }}>
        <label>
          <span className="tivela-os-kicker">Prix</span>
          <input className="tivela-os-input" type="number" value={price} onChange={(e) => setPrice(Number(e.target.value) || 0)} />
        </label>
        <label>
          <span className="tivela-os-kicker">Agence %</span>
          <input className="tivela-os-input" type="number" step="0.1" value={agency} onChange={(e) => setAgency(Number(e.target.value) || 0)} />
        </label>
        <label>
          <span className="tivela-os-kicker">{lang === 'en' ? 'Price stress %' : 'Stress prix %'}</span>
          <input className="tivela-os-slider" type="range" min={0} max={15} step={1} value={stress} onChange={(e) => setStress(Number(e.target.value))} />
        </label>
      </div>
      <p className="tivela-os-kpi" style={{ marginTop: 16 }}>
        {net.net.toLocaleString()} MAD
      </p>
      <p className="tivela-os-lead">
        Agence {net.agencyFee.toLocaleString()} · autres frais {net.other.toLocaleString()}
      </p>
    </section>
  );
}
