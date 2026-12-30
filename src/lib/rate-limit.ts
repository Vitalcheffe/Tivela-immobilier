import { getSupabaseAdmin } from './data';

const buckets = new Map<string, number[]>();

export function clientIp(req: Request): string {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip')?.trim() || 'unknown';
}

/** Fenêtre glissante en mémoire process. true = trop de requêtes. */
export function rateLimited(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (buckets.get(key) ?? []).filter((at) => now - at < windowMs);
  if (recent.length >= limit) {
    buckets.set(key, recent);
    return true;
  }
  recent.push(now);
  buckets.set(key, recent);
  return false;
}

export function resetRateLimitBuckets(): void {
  buckets.clear();
}

/**
 * Compteur durable dans Supabase (table rate_limit_hits, migration 0010).
 * Si la table ou la clé service est absente, repli sur la mémoire du process.
 */
export async function rateLimitedDurable(key: string, limit: number, windowMs: number): Promise<boolean> {
  const admin = getSupabaseAdmin();
  if (!admin) return rateLimited(key, limit, windowMs);

  const since = new Date(Date.now() - windowMs).toISOString();
  const { count, error } = await admin
    .from('rate_limit_hits')
    .select('id', { count: 'exact', head: true })
    .eq('bucket', key)
    .gte('hit_at', since);

  if (error) return rateLimited(key, limit, windowMs);
  if ((count ?? 0) >= limit) return true;

  const inserted = await admin.from('rate_limit_hits').insert({ bucket: key });
  if (inserted.error) return rateLimited(key, limit, windowMs);

  if (Math.random() < 0.02) {
    const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    void admin.from('rate_limit_hits').delete().lt('hit_at', cutoff);
  }

  return false;
}
