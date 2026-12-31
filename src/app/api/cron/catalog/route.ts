import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/data';
import { extractBrochureWithLlm } from '@/lib/catalog/brochure-llm';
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

  const prior = await admin.from('cron_runs').select('id').eq('job', 'catalog-llm').eq('ok', true).limit(1).maybeSingle();
  let llm: { engine: 'llm' | 'heuristic' } | null = null;
  if (!prior.data) {
    const probe = await extractBrochureWithLlm(
      'Programme Les Jardins de Californie. Promoteur Atlas Living. Casablanca, Californie. Appartement 3 chambres, 112 m2, a partir de 1 850 000 MAD. Livraison T4 2027. Paiement 30% a la reservation, 70% a la livraison.'
    );
    llm = { engine: probe.engine };
    await admin.from('cron_runs').insert({
      job: 'catalog-llm',
      ok: probe.engine === 'llm',
      finished_at: new Date().toISOString(),
      detail: { engine: probe.engine, programme: probe.extraction.programme_name }
    });
  }

  if (started.data?.id) {
    await admin
      .from('cron_runs')
      .update({ finished_at: new Date().toISOString(), ok: true, detail: { jobs, feeds, llm } })
      .eq('id', started.data.id);
  }
  return NextResponse.json({ ok: true, jobs, feeds, llm });
}
