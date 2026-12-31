import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/data';
import { captureMonthlySnapshots } from '@/features/market-data/snapshot';
import { emailSubscribers, generateAndStoreReport } from '@/features/market-report/store';
import { currentPeriod } from '@/features/market-data/stats';

export const runtime = 'nodejs';
export const maxDuration = 180;

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get('authorization');
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });
  const started = await admin.from('cron_runs').insert({ job: 'market-report', ok: null }).select('id').maybeSingle();
  const period = currentPeriod();
  const snapshots = await captureMonthlySnapshots(period);
  const payload = await generateAndStoreReport(period);
  const mail = await emailSubscribers(payload);
  if (started.data?.id) {
    await admin
      .from('cron_runs')
      .update({
        finished_at: new Date().toISOString(),
        ok: true,
        detail: { period, snapshots, mail }
      })
      .eq('id', started.data.id);
  }
  return NextResponse.json({ ok: true, period, snapshots, mail });
}
