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

  const [profiles, listings, leads, moderationListings, moderationProgrammes, orphanLeads, leads7d, signups7d, conversations7d, zones] =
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
      admin.from('ai_conversations').select('id', { count: 'exact', head: true }).gte('created_at', since7d),
      admin.from('market_zones').select('slug, city, country, name_ar, lat, lng, sample_count, source, updated_at, is_active')
    ]);
  const zoneRows = (zones.data ?? []) as Array<{
    slug: string;
    city: string;
    country: string;
    name_ar: string | null;
    lat: number | null;
    lng: number | null;
    sample_count: number | null;
    source: string | null;
    updated_at: string | null;
    is_active: boolean;
  }>;
  const staleBefore = Date.now() - 180 * 24 * 3600 * 1000;
  const emirates = ['dubai', 'abu-dhabi', 'sharjah', 'ajman', 'umm-al-quwain', 'ras-al-khaimah', 'fujairah'];
  const dataHealth = {
    zones: zoneRows.length,
    missingArabic: zoneRows.filter((row) => !row.name_ar).length,
    missingCoordinates: zoneRows.filter((row) => row.lat == null || row.lng == null).length,
    thinSamples: zoneRows.filter((row) => (row.sample_count ?? 0) < 20).length,
    staleZones: zoneRows.filter((row) => !row.updated_at || new Date(row.updated_at).getTime() < staleBefore).length,
    genericSource: zoneRows.filter((row) => !row.source || /IPAI/.test(row.source)).length,
    emiratesCovered: emirates.filter((city) => zoneRows.some((row) => row.city === city && row.is_active)).length,
    emiratesTotal: emirates.length
  };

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
      conversations7d: conversations7d.count ?? 0,
      dataHealth
    }
  });
}
