import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/data';
import { readJsonBody } from '@/lib/rbac-auth';
import { requireCatalogActor } from '@/lib/catalog/http';
import { enqueueJob } from '@/lib/catalog/jobs';
import { processCatalogJobs } from '@/lib/catalog/process-jobs';

export const runtime = 'nodejs';

const Schema = z.object({
  name: z.string().trim().min(2).max(80),
  url: z.string().url().max(500),
  format: z.enum(['auto', 'xml', 'json']).default('auto')
});

export async function GET(req: Request) {
  const actor = await requireCatalogActor(req);
  if (actor instanceof NextResponse) return actor;
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });
  const { data, error } = await admin.from('listing_feeds').select('*').eq('owner_user_id', actor.userId).order('created_at', { ascending: false });
  if (error) return NextResponse.json({ ok: true, pending_migration: true, feeds: [] });
  return NextResponse.json({ ok: true, feeds: data ?? [] });
}

export async function POST(req: Request) {
  const actor = await requireCatalogActor(req);
  if (actor instanceof NextResponse) return actor;
  const parsedBody = await readJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;
  const parsed = Schema.safeParse(parsedBody.body);
  if (!parsed.success) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  if (!/^https:\/\//i.test(parsed.data.url)) return NextResponse.json({ error: 'https_required' }, { status: 400 });
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });
  const { data, error } = await admin
    .from('listing_feeds')
    .insert({
      owner_user_id: actor.userId,
      agency_id: actor.agencyId,
      name: parsed.data.name,
      url: parsed.data.url,
      format: parsed.data.format
    })
    .select('*')
    .single();
  if (error || !data) return NextResponse.json({ error: 'migration_required' }, { status: 503 });
  await enqueueJob(admin, {
    kind: 'feed_sync',
    ownerUserId: actor.userId,
    agencyId: actor.agencyId,
    actorRole: actor.role,
    payload: { feed_id: data.id }
  });
  void processCatalogJobs(admin, 'inline');
  return NextResponse.json({ ok: true, feed: data });
}
