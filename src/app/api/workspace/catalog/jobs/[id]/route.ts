import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/data';
import { actorCanAccessJob } from '@/lib/catalog/auth';
import { requireCatalogActor } from '@/lib/catalog/http';
import { processCatalogJobs } from '@/lib/catalog/process-jobs';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const actor = await requireCatalogActor(req);
  if (actor instanceof NextResponse) return actor;
  const { id } = await params;
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });
  const { data } = await admin.from('catalog_jobs').select('*').eq('id', id).maybeSingle();
  if (!data || !actorCanAccessJob(actor, data)) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  if (data.status === 'queued') void processCatalogJobs(admin, 'poll');
  return NextResponse.json({ ok: true, job: data });
}
