import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/data';
import { readJsonBody } from '@/lib/rbac-auth';
import { requireCatalogActor } from '@/lib/catalog/http';
import { enqueueJob } from '@/lib/catalog/jobs';
import { processCatalogJobs } from '@/lib/catalog/process-jobs';

export const runtime = 'nodejs';
export const maxDuration = 60;

const Schema = z.object({
  path: z.string().min(8).max(240),
  filename: z.string().min(3).max(180),
  mapping: z.record(z.string()).optional(),
  apply: z.boolean().optional()
});

export async function POST(req: Request) {
  const actor = await requireCatalogActor(req);
  if (actor instanceof NextResponse) return actor;
  const parsedBody = await readJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;
  const parsed = Schema.safeParse(parsedBody.body);
  if (!parsed.success) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  if (!parsed.data.path.startsWith(`${actor.userId}/`)) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });
  const job = await enqueueJob(admin, {
    kind: 'import',
    ownerUserId: actor.userId,
    agencyId: actor.agencyId,
    actorRole: actor.role,
    payload: parsed.data
  });
  if (!job) return NextResponse.json({ error: 'migration_required' }, { status: 503 });
  void processCatalogJobs(admin, 'inline');
  return NextResponse.json({ ok: true, job });
}
