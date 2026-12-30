import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/data';
import { jsonError, resolveActor } from '@/lib/rbac-auth';
import { conversionRate } from '@/lib/listing-workflow';
import { leadScopeForActor } from '@/lib/lead-scope';

export const runtime = 'nodejs';

export async function GET(req: Request) {
  const actor = await resolveActor(req);
  if (!actor) return jsonError('unauthorized', 401);
  const admin = getSupabaseAdmin();
  if (!admin) return jsonError('store_unavailable', 503);

  let views = 0;
  let published = 0;
  if (actor.role === 'developer') {
    const { data } = await admin.from('developer_projects').select('view_count, publication_state').eq('developer_user_id', actor.userId);
    for (const row of data ?? []) {
      views += Number(row.view_count ?? 0);
      if (row.publication_state === 'published') published += 1;
    }
  } else {
    let query = admin.from('properties').select('view_count, listing_state, owner_user_id, agency_id');
    if (actor.agencyId) query = query.or(`owner_user_id.eq.${actor.userId},agency_id.eq.${actor.agencyId}`);
    else query = query.eq('owner_user_id', actor.userId);
    const { data } = await query;
    for (const row of data ?? []) {
      views += Number(row.view_count ?? 0);
      if (!row.listing_state || row.listing_state === 'published') published += 1;
    }
  }

  const scope = leadScopeForActor(actor);
  let leads = 0;
  let closed = 0;
  if (scope.kind !== 'none') {
    let query = admin.from('leads').select('status');
    if (scope.kind === 'agency') query = query.eq('assigned_agency_id', scope.agencyId);
    if (scope.kind === 'user') query = query.eq('assigned_user_id', scope.userId);
    const { data } = await query;
    leads = data?.length ?? 0;
    closed = (data ?? []).filter((row) => row.status === 'closed').length;
  }

  return NextResponse.json({
    ok: true,
    views,
    published,
    leads,
    closed,
    conversion: conversionRate(leads, views),
    formula: 'leads / vues'
  });
}
