import type { SupabaseClient } from '@supabase/supabase-js';

export type CatalogJobKind = 'brochure' | 'import' | 'feed_sync' | 'image_rehost';
export type CatalogJobStatus = 'queued' | 'running' | 'succeeded' | 'failed' | 'cancelled';

export interface CatalogJob {
  id: string;
  kind: CatalogJobKind;
  status: CatalogJobStatus;
  owner_user_id: string | null;
  agency_id: string | null;
  actor_role: string | null;
  payload: Record<string, unknown>;
  result: Record<string, unknown>;
  error: string | null;
  attempts: number;
  max_attempts: number;
}

export async function enqueueJob(
  admin: SupabaseClient,
  input: {
    kind: CatalogJobKind;
    ownerUserId: string | null;
    agencyId?: string | null;
    actorRole?: string | null;
    payload: Record<string, unknown>;
  }
): Promise<CatalogJob | null> {
  const { data, error } = await admin
    .from('catalog_jobs')
    .insert({
      kind: input.kind,
      owner_user_id: input.ownerUserId,
      agency_id: input.agencyId ?? null,
      actor_role: input.actorRole ?? null,
      payload: input.payload
    })
    .select('*')
    .single();
  if (error || !data) {
    console.error('[jobs] enqueue', error);
    return null;
  }
  return data as CatalogJob;
}

export async function claimJobs(admin: SupabaseClient, worker: string, limit: number): Promise<CatalogJob[]> {
  const now = new Date().toISOString();
  const { data, error } = await admin
    .from('catalog_jobs')
    .select('*')
    .in('status', ['queued', 'failed'])
    .lte('run_after', now)
    .order('created_at', { ascending: true })
    .limit(limit);
  if (error || !data) return [];

  const claimed: CatalogJob[] = [];
  for (const row of data as CatalogJob[]) {
    if (row.attempts >= row.max_attempts && row.status === 'failed') continue;
    const nextAttempts = row.attempts + 1;
    const updated = await admin
      .from('catalog_jobs')
      .update({ status: 'running', locked_at: now, locked_by: worker, attempts: nextAttempts, error: null })
      .eq('id', row.id)
      .in('status', ['queued', 'failed'])
      .select('*')
      .maybeSingle();
    if (updated.data) claimed.push(updated.data as CatalogJob);
  }
  return claimed;
}

export async function completeJob(admin: SupabaseClient, id: string, result: Record<string, unknown>): Promise<void> {
  await admin.from('catalog_jobs').update({ status: 'succeeded', result, error: null, locked_at: null }).eq('id', id);
}

export async function failJob(admin: SupabaseClient, job: CatalogJob, message: string): Promise<void> {
  const retry = job.attempts < job.max_attempts;
  const delayMs = Math.min(30 * 60_000, 15_000 * 2 ** Math.max(0, job.attempts - 1));
  await admin
    .from('catalog_jobs')
    .update({
      status: retry ? 'queued' : 'failed',
      error: message.slice(0, 800),
      locked_at: null,
      run_after: new Date(Date.now() + delayMs).toISOString()
    })
    .eq('id', job.id);
}
