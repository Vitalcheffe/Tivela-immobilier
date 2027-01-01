import { FALLBACK_RATES } from '@/lib/constants';
import type { CurrencyCode, RateTable } from '@/lib/types';

export interface FxSnapshot {
  rates: RateTable;
  live: boolean;
  updatedAt: string;
  source: string;
}

const WANTED: CurrencyCode[] = ['MAD', 'AED', 'EUR', 'USD'];

async function fetchUsdRates(url: string): Promise<Record<string, number> | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return null;
    const data = (await res.json()) as { rates?: Record<string, number> };
    return data.rates ?? null;
  } catch {
    return null;
  }
}

/** Même chaîne que /api/rates : clé ExchangeRate-API, puis open.er-api, puis taux de secours étiquetés. */
export async function loadFxSnapshot(): Promise<FxSnapshot> {
  const key = process.env.EXCHANGE_RATE_API_KEY?.trim();
  const sources: Array<{ url: string; source: string }> = [];
  if (key) sources.push({ url: `https://v6.exchangerate-api.com/v6/${key}/latest/USD`, source: 'ExchangeRate-API' });
  sources.push({ url: 'https://open.er-api.com/v6/latest/USD', source: 'open.er-api.com' });

  for (const item of sources) {
    const rates = await fetchUsdRates(item.url);
    if (rates && WANTED.every((code) => typeof rates[code] === 'number' && rates[code] > 0)) {
      return {
        rates: Object.fromEntries(WANTED.map((code) => [code, rates[code]])) as RateTable,
        live: true,
        updatedAt: new Date().toISOString(),
        source: item.source
      };
    }
  }

  return {
    rates: FALLBACK_RATES,
    live: false,
    updatedAt: new Date().toISOString(),
    source: 'Taux de secours Tivela (FALLBACK_RATES) — pas un fixing du jour'
  };
}
