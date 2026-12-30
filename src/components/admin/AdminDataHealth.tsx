'use client';

import { MOROCCO_CITY_MEDIANS, UAE_EMIRATES } from '@/components/workspace-os/market-context';
import type { CommandAgency, CommandProperty } from './command-center-model';

export function AdminDataHealth({
  properties,
  agencies
}: {
  properties: CommandProperty[];
  agencies: CommandAgency[];
}) {
  const cities = new Set(properties.map((property) => property.city.toLowerCase()));
  const missingNeighborhood = properties.filter((property) => !property.neighborhood_slug).length;
  const pending = agencies.filter((agency) => !agency.verified).length;

  return (
    <section className="tivela-os-panel">
      <p className="tivela-os-kicker">Santé des données</p>
      <h2 className="tivela-os-title" style={{ fontSize: 26 }}>
        Couverture Maroc · sept émirats
      </h2>
      <p className="tivela-os-lead">
        Les files de modération restent celles des leads, biens et agences réels. Une case vide signifie l’absence de donnée, pas un zéro inventé.
      </p>
      <div className="tivela-os-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', marginTop: 12 }}>
        <div>
          <p className="tivela-os-kicker">Biens réels</p>
          <p className="tivela-os-kpi">{properties.length}</p>
        </div>
        <div>
          <p className="tivela-os-kicker">Sans quartier</p>
          <p className="tivela-os-kpi">{missingNeighborhood}</p>
        </div>
        <div>
          <p className="tivela-os-kicker">Agences à vérifier</p>
          <p className="tivela-os-kpi">{pending}</p>
        </div>
      </div>
      <p className="tivela-os-kicker" style={{ marginTop: 16 }}>
        Villes Maroc avec médiane sourcée
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
        {MOROCCO_CITY_MEDIANS.map((city) => (
          <span key={city.id} className={`tivela-os-chip${cities.has(city.id) ? ' tivela-os-chip-green' : ''}`}>
            {city.name.fr} · n={city.sample} · {cities.has(city.id) ? 'annonce réelle' : 'pas d’annonce catalogue'}
          </span>
        ))}
      </div>
      <p className="tivela-os-kicker" style={{ marginTop: 16 }}>
        Émirats
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
        {UAE_EMIRATES.map((emirate) => (
          <span key={emirate.id} className={`tivela-os-chip${emirate.covered ? '' : ' tivela-os-chip-orange'}`}>
            {emirate.name.fr}
            {emirate.covered ? '' : ' · prix de zone absents'}
          </span>
        ))}
      </div>
    </section>
  );
}
