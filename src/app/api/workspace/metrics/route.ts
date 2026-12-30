import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/data';
import { jsonError, resolveActor } from '@/lib/rbac-auth';
import { leadScopeForActor } from '@/lib/lead-scope';
import { computeLeadKpis, dailyBuckets, parsePeriod, periodStart } from '@/lib/lead-pipeline';

export const runtime = 'nodejs';

export async function GET(req: Request) {
  const actor = await resolveActor(req);
  if (!actor) return jsonError('unauthorized', 401);
  const admin = getSupabaseAdmin();
  if (!admin) return jsonError('store_unavailable', 503);

  const period = parsePeriod(new URL(req.url).searchParams.get('period'));
  const since = periodStart(period).toISOString();

  let views = 0;
  let published = 0;
  const listingSlugs: string[] = [];
  if (actor.role === 'developer') {
    const { data } = await admin
      .from('developer_projects')
      .select('slug, view_count, publication_state')
      .eq('developer_user_id', actor.userId);
    for (const row of data ?? []) {
      views += Number(row.view_count ?? 0);
      if (row.publication_state === 'published') published += 1;
      if (row.slug) listingSlugs.push(String(row.slug));
    }
  } else if (actor.role !== 'buyer') {
    let query = admin.from('properties').select('slug, view_count, listing_state, owner_user_id, agency_id');
    if (actor.agencyId) query = query.or(`owner_user_id.eq.${actor.userId},agency_id.eq.${actor.agencyId}`);
    else query = query.eq('owner_user_id', actor.userId);
    const { data } = await query;
    for (const row of data ?? []) {
      views += Number(row.view_count ?? 0);
      if (!row.listing_state || row.listing_state === 'published') published += 1;
      if (row.slug) listingSlugs.push(String(row.slug));
    }
  }

  if (listingSlugs.length > 0) {
    const events = await admin
      .from('analytics_events')
      .select('id', { count: 'exact', head: true })
      .eq('event_name', 'listing_view')
      .gte('created_at', since)
      .in('listing_slug', listingSlugs.slice(0, 80));
    if (!events.error && typeof events.count === 'number' && events.count > 0) views = events.count;
  }

  const scope = leadScopeForActor(actor);
  let leadRows: Array<{ status: string; created_at: string; first_touched_at: string | null }> = [];
  if (scope.kind !== 'none') {
    let query = admin.from('leads').select('status, created_at, first_touched_at').gte('created_at', since);
    if (scope.kind === 'agency') query = query.eq('assigned_agency_id', scope.agencyId);
    if (scope.kind === 'user') query = query.eq('assigned_user_id', scope.userId);
    const { data } = await query;
    leadRows = (data ?? []) as typeof leadRows;
  }

  const kpis = computeLeadKpis(leadRows);
  return NextResponse.json({
    ok: true,
    period,
    views,
    published,
    leads: kpis.leads,
    closed: kpis.won,
    conversion: kpis.conversion,
    responseRate: kpis.responseRate,
    slaHours: kpis.slaHours,
    series: dailyBuckets(leadRows, period),
    formula: 'conversion = gagnés / leads ; réponse = contactés / leads ; SLA = heures avant premier contact'
  });
}
