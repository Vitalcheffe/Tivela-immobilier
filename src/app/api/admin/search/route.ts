import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/data';
import { requireAdminActor } from '@/lib/admin-auth';

export const runtime = 'nodejs';

export async function GET(req: Request) {
  if (!(await requireAdminActor('analytics.view'))) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const q = new URL(req.url).searchParams.get('q')?.trim() ?? '';
  if (q.length < 2) return NextResponse.json({ ok: true, results: [] });
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });
  const like = `%${q.replace(/[%_]/g, '')}%`;
  const [leads, listings, profiles, agencies] = await Promise.all([
    admin.from('leads').select('id, name, email, phone, status, source').or(`name.ilike.${like},email.ilike.${like},phone.ilike.${like}`).limit(8),
    admin.from('properties').select('id, slug, title_fr, city, listing_state').eq('is_demo', false).or(`title_fr.ilike.${like},slug.ilike.${like},city.ilike.${like}`).limit(8),
    admin.from('user_profiles').select('user_id, email, display_name, role, status').or(`email.ilike.${like},display_name.ilike.${like}`).limit(8),
    admin.from('agencies').select('id, name, slug, city, verified').eq('is_demo', false).or(`name.ilike.${like},slug.ilike.${like}`).limit(8)
  ]);
  return NextResponse.json({
    ok: true,
    results: [
      ...(leads.data ?? []).map((row) => ({ kind: 'lead', id: row.id, label: row.name || row.email || row.phone, meta: row.status })),
      ...(listings.data ?? []).map((row) => ({ kind: 'listing', id: row.id, label: row.title_fr, meta: row.listing_state })),
      ...(profiles.data ?? []).map((row) => ({ kind: 'account', id: row.user_id, label: row.display_name || row.email, meta: row.role })),
      ...(agencies.data ?? []).map((row) => ({ kind: 'agency', id: row.id, label: row.name, meta: row.verified ? 'verified' : 'pending' }))
    ]
  });
}
