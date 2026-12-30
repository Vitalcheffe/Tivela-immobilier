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

  const [profiles, listings, leads] = await Promise.all([
    admin.from('user_profiles').select('role'),
    admin.from('properties').select('listing_state, is_demo').eq('is_demo', false),
    admin.from('leads').select('source')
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
    leads_by_source: tally(leads.data as Array<Record<string, unknown>> | null, 'source')
  });
}
