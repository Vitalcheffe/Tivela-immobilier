import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/data';
import { requireAdminActor } from '@/lib/admin-auth';
import { writeAdminAudit } from '@/lib/admin-audit';
import { isLeadStatus } from '@/lib/lead-pipeline';

export const runtime = 'nodejs';

const BodySchema = z.object({
  kind: z.enum(['leads', 'listings']),
  ids: z.array(z.string().min(1).max(80)).min(1).max(50),
  action: z.enum(['status', 'publish', 'reject']),
  status: z.string().optional(),
  reason: z.string().trim().max(400).optional()
});

export async function POST(req: Request) {
  const actor = await requireAdminActor('leads.manage');
  if (!actor) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const parsed = BodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });

  if (parsed.data.kind === 'leads') {
    if (parsed.data.action !== 'status' || !parsed.data.status || !isLeadStatus(parsed.data.status)) {
      return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
    }
    const { error } = await admin.from('leads').update({ status: parsed.data.status }).in('id', parsed.data.ids);
    if (error) return NextResponse.json({ error: 'update_failed' }, { status: 500 });
    await writeAdminAudit(actor, 'leads.bulk_status', 'lead', parsed.data.ids.join(','), { status: parsed.data.status });
    return NextResponse.json({ ok: true, updated: parsed.data.ids.length });
  }

  const listingActor = await requireAdminActor('listings.manage');
  if (!listingActor) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (parsed.data.action === 'publish') {
    const { error } = await admin
      .from('properties')
      .update({ listing_state: 'published', published_at: new Date().toISOString(), rejection_reason: null })
      .in('id', parsed.data.ids)
      .eq('is_demo', false);
    if (error) return NextResponse.json({ error: 'update_failed' }, { status: 500 });
  } else if (parsed.data.action === 'reject') {
    const { error } = await admin
      .from('properties')
      .update({ listing_state: 'rejected', rejection_reason: parsed.data.reason || 'Rejeté en lot' })
      .in('id', parsed.data.ids)
      .eq('is_demo', false);
    if (error) return NextResponse.json({ error: 'update_failed' }, { status: 500 });
  } else {
    return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  }
  await writeAdminAudit(listingActor, `listings.bulk_${parsed.data.action}`, 'listing', parsed.data.ids.join(','), {});
  return NextResponse.json({ ok: true, updated: parsed.data.ids.length });
}
