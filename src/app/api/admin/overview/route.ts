import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/data';
import { requireAdminActor } from '@/lib/admin-auth';

export const runtime = 'nodejs';

function tally(rows: Array<Record<string, unknown>> | null, key: string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const row of rows ?? []) {
    const value = String(row[key] ?? 'inconnu');
    out[value] = (out[value] ?? 0) + 1;
  }
  return out;
}

export async function GET() {
  if (!(await requireAdminActor('analytics.view'))) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });

  const since7d = new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString();

  const [profiles, listings, leads, moderationListings, moderationProgrammes, orphanLeads, leads7d, signups7d, conversations7d] =
    await Promise.all([
      admin.from('user_profiles').select('role'),
      admin.from('properties').select('listing_state, is_demo').eq('is_demo', false),
      admin.from('leads').select('source'),
      // Santé (spec §6) : compteurs réels pour la page d'accueil admin.
      admin.from('properties').select('id', { count: 'exact', head: true }).eq('listing_state', 'submitted'),
      admin.from('developer_projects').select('id', { count: 'exact', head: true }).eq('publication_state', 'submitted'),
      admin.from('leads').select('id', { count: 'exact', head: true }).is('assigned_agency_id', null).is('assigned_user_id', null),
      admin.from('leads').select('id', { count: 'exact', head: true }).gte('created_at', since7d),
      admin.from('user_profiles').select('id', { count: 'exact', head: true }).gte('created_at', since7d),
      admin.from('ai_conversations').select('id', { count: 'exact', head: true }).gte('created_at', since7d)
    ]);

  return NextResponse.json({
    ok: true,
    signups_by_role: tally(profiles.data as Array<Record<string, unknown>> | null, 'role'),
    listings_by_status: tally(
      ((listings.data ?? []) as Array<Record<string, unknown>>).map((row) => ({
        listing_state: row.listing_state ?? 'published'
      })),
      'listing_state'
    ),
    leads_by_source: tally(leads.data as Array<Record<string, unknown>> | null, 'source'),
    health: {
      moderationPending: (moderationListings.count ?? 0) + (moderationProgrammes.count ?? 0),
      orphanLeads: orphanLeads.count ?? 0,
      leads7d: leads7d.count ?? 0,
      signups7d: signups7d.count ?? 0,
      conversations7d: conversations7d.count ?? 0
    }
  });
}
