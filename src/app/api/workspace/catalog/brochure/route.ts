import { NextResponse } from 'next/server';
import { z } from 'zod';
import { readJsonBody } from '@/lib/rbac-auth';
import { requireCatalogActor, startBrochureJob } from '@/lib/catalog/http';

export const runtime = 'nodejs';
export const maxDuration = 120;

const Schema = z.object({ path: z.string().min(8).max(240) });

export async function POST(req: Request) {
  const actor = await requireCatalogActor(req);
  if (actor instanceof NextResponse) return actor;
  const parsedBody = await readJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;
  const parsed = Schema.safeParse(parsedBody.body);
  if (!parsed.success) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  return startBrochureJob({
    ownerUserId: actor.userId,
    agencyId: actor.agencyId,
    actorRole: actor.role,
    path: parsed.data.path
  });
}
