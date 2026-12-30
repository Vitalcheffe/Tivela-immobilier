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
  const jobs = await processCatalogJobs(admin, 'cron-catalog');
  const feeds = await syncDueFeeds(admin, FEED_SYNC_BATCH);
  return NextResponse.json({ ok: true, jobs, feeds });
}
