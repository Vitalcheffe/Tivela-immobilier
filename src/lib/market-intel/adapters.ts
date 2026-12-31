import { INTEL_UA, loadRobots, politeFetch } from './fetch';
import { parseRobots } from './robots';
import { parseAggregateHints, parseProgrammeLeads, type ProgrammeLeadHint } from './parse-aggregates';

export interface IntelTarget {
  city: string;
  country: 'MA' | 'AE';
  currency: 'MAD' | 'AED';
  path: string;
  propertyType: string;
}

export interface IntelAdapter {
  id: string;
  origin: string;
  targets: IntelTarget[];
}

export interface AdapterResult {
  adapter: string;
  aggregates: Array<{
    city: string;
    country: 'MA' | 'AE';
    currency: 'MAD' | 'AED';
    propertyType: string;
    listingVolume: number | null;
    pricePerSqm: number | null;
  }>;
  leads: Array<ProgrammeLeadHint & { country: 'MA' | 'AE' }>;
  events: Array<{ level: 'info' | 'warn' | 'error'; message: string }>;
}

export const INTEL_ADAPTERS: IntelAdapter[] = [
  {
    id: 'mubawab',
    origin: 'https://www.mubawab.ma',
    targets: [
      { city: 'casablanca', country: 'MA', currency: 'MAD', path: '/fr/ct/casablanca/immobilier-a-vendre', propertyType: 'apartment' },
      { city: 'marrakech', country: 'MA', currency: 'MAD', path: '/fr/ct/marrakech/immobilier-a-vendre', propertyType: 'apartment' }
    ]
  },
  {
    id: 'avito',
    origin: 'https://www.avito.ma',
    targets: [{ city: 'casablanca', country: 'MA', currency: 'MAD', path: '/fr/casablanca/appartements', propertyType: 'apartment' }]
  },
  {
    id: 'yakeey',
    origin: 'https://www.yakeey.com',
    targets: [{ city: 'casablanca', country: 'MA', currency: 'MAD', path: '/fr/achat/casablanca', propertyType: 'apartment' }]
  },
  {
    id: 'sarouty',
    origin: 'https://www.sarouty.ma',
    targets: [{ city: 'casablanca', country: 'MA', currency: 'MAD', path: '/fr/vente/casablanca', propertyType: 'apartment' }]
  },
  {
    id: 'bayut',
    origin: 'https://www.bayut.com',
    targets: [{ city: 'dubai', country: 'AE', currency: 'AED', path: '/for-sale/property/dubai/', propertyType: 'apartment' }]
  },
  {
    id: 'propertyfinder',
    origin: 'https://www.propertyfinder.ae',
    targets: [{ city: 'dubai', country: 'AE', currency: 'AED', path: '/en/buy/dubai/apartments-for-sale.html', propertyType: 'apartment' }]
  }
];

export async function runAdapter(adapter: IntelAdapter): Promise<AdapterResult> {
  const events: AdapterResult['events'] = [];
  const aggregates: AdapterResult['aggregates'] = [];
  const leads: AdapterResult['leads'] = [];
  try {
    const robotsFile = await loadRobots(adapter.origin);
    if (robotsFile.status !== 200 && robotsFile.status !== 404) {
      events.push({ level: 'warn', message: `${adapter.id} robots.txt HTTP ${robotsFile.status}` });
      return { adapter: adapter.id, aggregates, leads, events };
    }
    const robots = parseRobots(robotsFile.status === 404 ? 'User-agent: *\nAllow: /' : robotsFile.text, INTEL_UA);
    for (const target of adapter.targets) {
      if (!robots.allowed(target.path)) {
        events.push({ level: 'warn', message: `${adapter.id} robots interdit ${target.path}` });
        continue;
      }
      const page = await politeFetch(`${adapter.origin}${target.path}`);
      if (!page.ok) {
        events.push({ level: 'warn', message: `${adapter.id} ${target.path} HTTP ${page.status}` });
        continue;
      }
      const hints = parseAggregateHints(page.text, target.currency);
      aggregates.push({
        city: target.city,
        country: target.country,
        currency: target.currency,
        propertyType: target.propertyType,
        listingVolume: hints.listingVolume,
        pricePerSqm: hints.pricePerSqm
      });
      for (const lead of parseProgrammeLeads(page.text, target.city)) {
        leads.push({ ...lead, country: target.country });
      }
      events.push({ level: 'info', message: `${adapter.id} ${target.city} collecté` });
    }
  } catch (error) {
    events.push({ level: 'error', message: `${adapter.id} ${error instanceof Error ? error.message : 'échec'}` });
  }
  return { adapter: adapter.id, aggregates, leads, events };
}
