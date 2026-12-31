import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/data';
import { processCatalogJobs } from '@/lib/catalog/process-jobs';
import { syncDueFeeds } from '@/lib/catalog/feed-sync';
import { FEED_SYNC_BATCH } from '@/lib/catalog/limits';

export const runtime = 'nodejs';
export const maxDuration = 120;

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get('authorization');
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });
  const started = await admin.from('cron_runs').insert({ job: 'catalog', ok: null }).select('id').maybeSingle();
  const jobs = await processCatalogJobs(admin, 'cron-catalog');
  const feeds = await syncDueFeeds(admin, FEED_SYNC_BATCH);
  if (started.data?.id) {
    await admin
      .from('cron_runs')
      .update({ finished_at: new Date().toISOString(), ok: true, detail: { jobs, feeds } })
      .eq('id', started.data.id);
  }
  return NextResponse.json({ ok: true, jobs, feeds });
}
