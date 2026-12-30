import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/data';
import { readJsonBody } from '@/lib/rbac-auth';
import { requireCatalogActor } from '@/lib/catalog/http';
import { autoPublishFor, loadPublisherFlags } from '@/lib/supply-store';
import { notifyListingState } from '@/lib/supply-mail';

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
  price_from: z.number().positive().optional(),
  units: z.array(z.object({ label: z.string(), bedrooms: z.number(), surface: z.number(), price: z.number() })).max(400).optional(),
  submit: z.boolean().optional()
});

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const actor = await requireCatalogActor(req);
  if (actor instanceof NextResponse) return actor;
  const { id } = await params;
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });
  const { data } = await admin.from('developer_projects').select('*').eq('id', id).maybeSingle();
  if (!data) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  const owns = data.developer_user_id === actor.userId || (data.agency_id && data.agency_id === actor.agencyId);
  if (!owns) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  return NextResponse.json({ ok: true, programme: data });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const actor = await requireCatalogActor(req);
  if (actor instanceof NextResponse) return actor;
  const { id } = await params;
  const parsedBody = await readJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;
  const parsed = Schema.safeParse(parsedBody.body);
  if (!parsed.success) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });
  const { data: row } = await admin.from('developer_projects').select('*').eq('id', id).maybeSingle();
  if (!row) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  const owns = row.developer_user_id === actor.userId || (row.agency_id && row.agency_id === actor.agencyId);
  if (!owns) return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  const patch: Record<string, unknown> = {};
  if (parsed.data.title) {
    patch.title = parsed.data.title;
    patch.title_fr = parsed.data.title;
  }
  if (parsed.data.city) patch.city = parsed.data.city;
  if (parsed.data.zone !== undefined) patch.zone = parsed.data.zone;
  if (parsed.data.address !== undefined) patch.address = parsed.data.address;
  if (parsed.data.description_fr !== undefined) patch.description_fr = parsed.data.description_fr;
  if (parsed.data.description_en !== undefined) patch.description_en = parsed.data.description_en;
  if (parsed.data.description_ar !== undefined) patch.description_ar = parsed.data.description_ar;
  if (parsed.data.developer_name !== undefined) patch.developer_name = parsed.data.developer_name;
  if (parsed.data.delivery_quarter !== undefined) patch.delivery_quarter = parsed.data.delivery_quarter;
  if (parsed.data.units) {
    patch.units = parsed.data.units;
    patch.units_total = parsed.data.units.length;
    patch.units_available = parsed.data.units.length;
  }
  if (parsed.data.price_from) {
    if (row.country === 'AE') patch.price_from_aed = parsed.data.price_from;
    else patch.price_from_mad = parsed.data.price_from;
  }
  if (Object.keys(patch).length) {
    const updated = await admin.from('developer_projects').update(patch).eq('id', id);
    if (updated.error) return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }
  if (!parsed.data.submit) return NextResponse.json({ ok: true, publication_state: row.publication_state });

  const flags = await loadPublisherFlags(admin, actor.userId, actor.agencyId);
  if (autoPublishFor(actor.role === 'developer' ? 'developer' : actor.role, flags.profile, flags.agency)) {
    const published = await admin
      .from('developer_projects')
      .update({ publication_state: 'published', status: 'launching', published_at: new Date().toISOString(), rejection_reason: null })
      .eq('id', id);
    if (published.error) return NextResponse.json({ error: 'server_error' }, { status: 500 });
    await notifyListingState({ to: flags.profile?.email ?? actor.email, title: parsed.data.title || row.title, state: 'published' });
    return NextResponse.json({ ok: true, publication_state: 'published' });
  }
  const submitted = await admin
    .from('developer_projects')
    .update({ publication_state: 'submitted', submitted_at: new Date().toISOString(), rejection_reason: null })
    .eq('id', id);
  if (submitted.error) return NextResponse.json({ error: 'server_error' }, { status: 500 });
  await notifyListingState({ to: flags.profile?.email ?? actor.email, title: parsed.data.title || row.title, state: 'submitted' });
  return NextResponse.json({ ok: true, publication_state: 'submitted' });
}
