import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/data';
import { requireAdminActor } from '@/lib/admin-auth';
import { writeAdminAudit } from '@/lib/admin-audit';

export const runtime = 'nodejs';

const Schema = z.object({
  title: z.string().trim().min(4).max(160).optional(),
  city: z.string().trim().min(2).max(80).optional(),
  zone: z.string().trim().max(120).nullable().optional(),
  address: z.string().trim().max(240).nullable().optional(),
  description_fr: z.string().max(4000).nullable().optional(),
  description_en: z.string().max(4000).nullable().optional(),
  description_ar: z.string().max(4000).nullable().optional(),
  developer_name: z.string().max(160).nullable().optional(),
  delivery_quarter: z.string().max(40).nullable().optional(),
  submit: z.boolean().optional()
});

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdminActor('listings.manage'))) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const { id } = await params;
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });
  const { data } = await admin.from('developer_projects').select('*').eq('id', id).maybeSingle();
  if (!data) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  return NextResponse.json({ ok: true, programme: data });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const actor = await requireAdminActor('listings.manage');
  if (!actor) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const { id } = await params;
  const parsed = Schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });
  const patch: Record<string, unknown> = { ...parsed.data };
  delete patch.submit;
  if (parsed.data.title) patch.title_fr = parsed.data.title;
  if (parsed.data.submit) {
    patch.publication_state = 'submitted';
    patch.submitted_at = new Date().toISOString();
  }
  const updated = await admin.from('developer_projects').update(patch).eq('id', id);
  if (updated.error) return NextResponse.json({ error: 'server_error' }, { status: 500 });
  await writeAdminAudit(actor, parsed.data.submit ? 'catalog.submit' : 'catalog.review', 'programme', id);
  return NextResponse.json({ ok: true, publication_state: parsed.data.submit ? 'submitted' : 'draft' });
}
