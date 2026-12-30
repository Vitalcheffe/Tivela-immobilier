import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminActor } from '@/lib/admin-auth';
import { signCatalogUpload } from '@/lib/catalog/http';

export const runtime = 'nodejs';

const Schema = z.object({
  kind: z.enum(['brochure', 'import']),
  filename: z.string().min(3).max(180),
  bytes: z.number().int().positive()
});

export async function POST(req: Request) {
  const actor = await requireAdminActor('listings.manage');
  if (!actor) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const parsed = Schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  const signed = await signCatalogUpload({
    ownerId: actor.userId,
    kind: parsed.data.kind,
    filename: parsed.data.filename,
    bytes: parsed.data.bytes
  });
  if ('error' in signed) return NextResponse.json({ error: signed.error }, { status: signed.status });
  return NextResponse.json({ ok: true, ...signed });
}
