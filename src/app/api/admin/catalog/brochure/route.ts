import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminActor } from '@/lib/admin-auth';
import { writeAdminAudit } from '@/lib/admin-audit';
import { startBrochureJob } from '@/lib/catalog/http';

export const runtime = 'nodejs';
export const maxDuration = 120;

export async function POST(req: Request) {
  const actor = await requireAdminActor('listings.manage');
  if (!actor) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const parsed = z.object({ path: z.string().min(8).max(240) }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  await writeAdminAudit(actor, 'catalog.brochure', 'job', parsed.data.path);
  return startBrochureJob({
    ownerUserId: actor.userId,
    agencyId: null,
    actorRole: 'admin',
    path: parsed.data.path
  });
}
