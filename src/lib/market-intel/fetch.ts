export const INTEL_UA = 'TivelaMarketIntel/1.0 (+https://tivela.ma; aggregates-only; contact=amine@tivela.ma)';

const lastHit = new Map<string, number>();
const MIN_GAP_MS = 8000;

export async function politeFetch(url: string): Promise<{ ok: boolean; status: number; text: string }> {
  const host = new URL(url).host;
  const wait = Math.max(0, MIN_GAP_MS - (Date.now() - (lastHit.get(host) ?? 0)));
  if (wait) await new Promise((resolve) => setTimeout(resolve, wait));
  lastHit.set(host, Date.now());
  try {
    const response = await fetch(url, {
      headers: { 'User-Agent': INTEL_UA, Accept: 'text/html,application/xhtml+xml,text/plain;q=0.9' },
      signal: AbortSignal.timeout(12000),
      redirect: 'follow'
    });
    const text = await response.text();
    return { ok: response.ok, status: response.status, text: text.slice(0, 400_000) };
  } catch (error) {
    return { ok: false, status: 0, text: error instanceof Error ? error.message : 'fetch_failed' };
  }
}

export async function loadRobots(origin: string): Promise<{ status: number; text: string }> {
  const result = await politeFetch(`${origin.replace(/\/$/, '')}/robots.txt`);
  return { status: result.status, text: result.ok ? result.text : '' };
}
