import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/data';
import { requireAdminActor } from '@/lib/admin-auth';

export const runtime = 'nodejs';

export async function GET() {
  if (!(await requireAdminActor('analytics.view'))) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const [profiles, listings, leads, moderation, events, crons] = await Promise.all([
    admin.from('user_profiles').select('user_id', { count: 'exact', head: true }),
    admin.from('properties').select('id', { count: 'exact', head: true }).eq('is_demo', false),
    admin.from('leads').select('id', { count: 'exact', head: true }),
    admin.from('properties').select('id', { count: 'exact', head: true }).eq('listing_state', 'submitted'),
    admin.from('analytics_events').select('event_name').gte('created_at', since),
    admin.from('cron_runs').select('job, started_at, finished_at, ok, detail').order('started_at', { ascending: false }).limit(8)
  ]);

  const eventCounts: Record<string, number> = {};
  for (const row of events.data ?? []) {
    const name = String(row.event_name);
    eventCounts[name] = (eventCounts[name] ?? 0) + 1;
  }

  return NextResponse.json({
    ok: true,
    signups: profiles.count ?? 0,
    listings: listings.count ?? 0,
    leads: leads.count ?? 0,
    moderation: moderation.count ?? 0,
    events_24h: eventCounts,
    crons: crons.data ?? [],
    pending_migration: Boolean(events.error || crons.error)
  });
}
