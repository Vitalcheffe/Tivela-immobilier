import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/data';
import { requireAdminActor } from '@/lib/admin-auth';
import { writeAdminAudit } from '@/lib/admin-audit';
import { missingRelation, publishProperty } from '@/lib/supply-store';
import { notifyListingState } from '@/lib/supply-mail';

export const runtime = 'nodejs';

const BodySchema = z.object({
  kind: z.enum(['listing', 'programme']),
  id: z.string().min(1).max(80),
  decision: z.enum(['approve', 'reject']),
  reason: z.string().trim().max(400).optional()
});

export async function GET() {
  if (!(await requireAdminActor('listings.manage'))) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });

  const listings = await admin
    .from('properties')
    .select('id, slug, title_fr, city, listing_state, submitted_at, owner_user_id, agency_id')
    .eq('listing_state', 'submitted')
    .order('submitted_at', { ascending: true });
  const programmes = await admin
    .from('developer_projects')
    .select('id, slug, title, city, publication_state, submitted_at, developer_user_id')
    .eq('publication_state', 'submitted')
    .order('submitted_at', { ascending: true });

  if (listings.error && missingRelation(listings.error.message)) {
    return NextResponse.json({ ok: true, pending_migration: true, listings: [], programmes: [] });
  }
  return NextResponse.json({
    ok: true,
    listings: listings.data ?? [],
    programmes: programmes.error ? [] : programmes.data ?? []
  });
}

export async function POST(req: Request) {
  const actor = await requireAdminActor('listings.manage');
  if (!actor) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const parsed = BodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  if (parsed.data.decision === 'reject' && !parsed.data.reason) {
    return NextResponse.json({ error: 'reason_required' }, { status: 400 });
  }

  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });

  if (parsed.data.kind === 'listing') {
    const { data: row } = await admin.from('properties').select('id, title_fr, owner_user_id').eq('id', parsed.data.id).maybeSingle();
    if (!row) return NextResponse.json({ error: 'not_found' }, { status: 404 });
    const { data: profile } = row.owner_user_id
      ? await admin.from('user_profiles').select('email').eq('user_id', row.owner_user_id).maybeSingle()
      : { data: null };
    if (parsed.data.decision === 'approve') {
      const ok = await publishProperty(admin, row.id, profile?.email);
      if (!ok) return NextResponse.json({ error: 'server_error' }, { status: 500 });
    } else {
      await admin
        .from('properties')
        .update({ listing_state: 'rejected', rejection_reason: parsed.data.reason })
        .eq('id', row.id);
      await notifyListingState({ to: profile?.email, title: row.title_fr, state: 'rejected', reason: parsed.data.reason });
    }
  } else {
    const { data: row } = await admin
      .from('developer_projects')
      .select('id, title, developer_user_id')
      .eq('id', parsed.data.id)
      .maybeSingle();
    if (!row) return NextResponse.json({ error: 'not_found' }, { status: 404 });
    const { data: profile } = await admin.from('user_profiles').select('email').eq('user_id', row.developer_user_id).maybeSingle();
    if (parsed.data.decision === 'approve') {
      await admin
        .from('developer_projects')
        .update({ publication_state: 'published', status: 'launching', published_at: new Date().toISOString(), rejection_reason: null })
        .eq('id', row.id);
      await notifyListingState({ to: profile?.email, title: row.title, state: 'published' });
    } else {
      await admin
        .from('developer_projects')
        .update({ publication_state: 'rejected', rejection_reason: parsed.data.reason })
        .eq('id', row.id);
      await notifyListingState({ to: profile?.email, title: row.title, state: 'rejected', reason: parsed.data.reason });
    }
  }

  await writeAdminAudit(actor, `moderation.${parsed.data.decision}`, parsed.data.kind, parsed.data.id, {
    reason: parsed.data.reason ?? null
  });
  return NextResponse.json({ ok: true });
}
