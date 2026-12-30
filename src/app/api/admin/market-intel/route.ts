import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/data';
import { requireAdminActor } from '@/lib/admin-auth';
import { collectMarketIntel } from '@/lib/market-intel/collect';
import { writeAdminAudit } from '@/lib/admin-audit';

export const runtime = 'nodejs';
export const maxDuration = 120;

export async function GET() {
  if (!(await requireAdminActor('analytics.view'))) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });
  const [aggregates, leads, runs, events] = await Promise.all([
    admin.from('market_intel_aggregates').select('*').order('collected_at', { ascending: false }).limit(200),
    admin.from('market_intel_leads').select('*').order('last_seen_at', { ascending: false }).limit(100),
    admin.from('market_intel_runs').select('*').order('started_at', { ascending: false }).limit(10),
    admin.from('market_intel_events').select('*').order('created_at', { ascending: false }).limit(40)
  ]);
  if (aggregates.error) {
    return NextResponse.json({ ok: true, pending_migration: true, aggregates: [], leads: [], runs: [], events: [] });
  }
  return NextResponse.json({
    ok: true,
    aggregates: aggregates.data ?? [],
    leads: leads.data ?? [],
    runs: runs.data ?? [],
    events: events.data ?? []
  });
}

export async function POST() {
  const actor = await requireAdminActor('analytics.view');
  if (!actor) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });
  const result = await collectMarketIntel(admin);
  await writeAdminAudit(actor, 'market_intel.collect', 'run', String(result.run_id ?? ''));
  return NextResponse.json({ ok: true, ...result });
}
