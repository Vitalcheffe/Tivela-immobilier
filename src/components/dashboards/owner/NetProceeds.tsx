'use client';

import { useMemo, useState } from 'react';
import { MOROCCO_FEE_LINES } from '@/components/workspace-os/market-context';

export function NetProceeds({ locale, asking }: { locale: string; asking: number }) {
  const lang = locale === 'en' || locale === 'ar' ? locale : 'fr';
  const [price, setPrice] = useState(asking);
  const [agency, setAgency] = useState(3.5);
  const net = useMemo(() => {
    const agencyFee = Math.round(price * (agency / 100));
    const other = MOROCCO_FEE_LINES.filter((line) => line.id !== 'agency').reduce((sum, line) => sum + Math.round(price * line.rate), 0);
    return { agencyFee, other, net: price - agencyFee - other };
  }, [price, agency]);

  return (
    <section className="tivela-os-panel">
      <p className="tivela-os-kicker">{lang === 'en' ? 'Net sale proceeds' : 'Produit net de vente'}</p>
      <h2 className="tivela-os-title" style={{ fontSize: 26 }}>
        {lang === 'en' ? 'Asking price minus editable fees' : 'Prix demandé moins frais éditables'}
      </h2>
      <p className="tivela-os-lead">
        Formule : prix − commission agence − enregistrement 4 % − conservation 1,5 % − notaire ≈ 1,1 %. Hypothèses Maroc, à ajuster. Pas un décompte notarié.
      </p>
      <div className="tivela-os-grid" style={{ gridTemplateColumns: '1fr 1fr', marginTop: 12 }}>
        <label>
          <span className="tivela-os-kicker">Prix</span>
          <input className="tivela-os-input" type="number" value={price} onChange={(e) => setPrice(Number(e.target.value) || 0)} />
        </label>
        <label>
          <span className="tivela-os-kicker">Agence %</span>
          <input className="tivela-os-input" type="number" step="0.1" value={agency} onChange={(e) => setAgency(Number(e.target.value) || 0)} />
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
