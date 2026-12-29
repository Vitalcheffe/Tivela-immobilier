import { NextResponse } from 'next/server';
import { FALLBACK_RATES } from '@/lib/constants';

export const runtime = 'nodejs';
export const revalidate = 3600; // cache serveur 1h

interface ErApiResult {
  result?: string;
  rates?: Record<string, number>;
}

/**
 * Devises temps réel — MAD / AED / EUR / USD (pivot USD).
 * Chaîne : ExchangeRate-API (si clé) → open.er-api.com (gratuit) → taux de secours statiques.
 * Réponse cacheable 1h côté CDN.
 */
export async function GET() {
  const wanted = ['MAD', 'AED', 'EUR', 'USD'];

  const sources: (() => Promise<Record<string, number> | null>)[] = [
    async () => {
      const key = process.env.EXCHANGE_RATE_API_KEY;
      if (!key) return null;
      try {
        const res = await fetch(`https://v6.exchangerate-api.com/v6/${key}/latest/USD`, { signal: AbortSignal.timeout(5000) });
        if (!res.ok) return null;
        const data = (await res.json()) as ErApiResult;
        return data.rates ?? null;
      } catch {
        return null;
      }
    },
    async () => {
      try {
        const res = await fetch('https://open.er-api.com/v6/latest/USD', { signal: AbortSignal.timeout(6000) });
        if (!res.ok) return null;
        const data = (await res.json()) as ErApiResult;
        return data.rates ?? null;
      } catch {
        return null;
      }
    }
  ];

  for (const load of sources) {
    const rates = await load();
    if (rates && wanted.every((c) => typeof rates[c] === 'number' && rates[c] > 0)) {
      const filtered = Object.fromEntries(wanted.map((c) => [c, rates[c]]));
      return NextResponse.json(
        { rates: filtered, live: true, updated_at: new Date().toISOString() },
        { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } }
      );
    }
  }

  return NextResponse.json(
    { rates: FALLBACK_RATES, live: false, updated_at: new Date().toISOString() },
    { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } }
  );
}
