import { NextResponse } from 'next/server';
import { z } from 'zod';
import { readJsonBody } from '@/lib/rbac-auth';
import { requireCatalogActor, signCatalogUpload } from '@/lib/catalog/http';

export const runtime = 'nodejs';

const Schema = z.object({
  kind: z.enum(['brochure', 'import']),
  filename: z.string().min(3).max(180),
  bytes: z.number().int().positive()
});

export async function POST(req: Request) {
  const actor = await requireCatalogActor(req);
  if (actor instanceof NextResponse) return actor;
  const parsedBody = await readJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;
  const parsed = Schema.safeParse(parsedBody.body);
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
