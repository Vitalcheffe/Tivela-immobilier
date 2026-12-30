import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/data';
import { requireAdminActor } from '@/lib/admin-auth';
import { writeAdminAudit } from '@/lib/admin-audit';
import { loadAdminAgencies } from '../command-center';

export const runtime = 'nodejs';

const BodySchema = z
  .object({
    id: z.string().min(1).max(80),
    verified: z.boolean().optional(),
    max_seats: z.number().int().min(1).max(100).optional()
  })
  .refine((value) => value.verified !== undefined || value.max_seats !== undefined, {
    message: 'empty_patch'
  });

function unauthorized() {
  return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
}

export async function GET() {
  if (!(await requireAdminActor('agencies.verify'))) return unauthorized();
  const payload = await loadAdminAgencies();
  return NextResponse.json(payload);
}

export async function PATCH(req: Request) {
  const actor = await requireAdminActor('agencies.verify');
  if (!actor) return unauthorized();

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const parsed = BodySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });

  const admin = getSupabaseAdmin();
  if (!admin) {
    // Aucun repli démo : sans base, une agence réelle ne peut pas être modifiée.
    return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });
  }

  const patch: { verified?: boolean; max_seats?: number } = {};
  if (parsed.data.verified !== undefined) patch.verified = parsed.data.verified;
  if (parsed.data.max_seats !== undefined) patch.max_seats = parsed.data.max_seats;

  const { error } = await admin.from('agencies').update(patch).eq('id', parsed.data.id);
  if (error) return NextResponse.json({ error: 'update_failed' }, { status: 500 });

  await writeAdminAudit(actor, 'agencies.update', 'agency', parsed.data.id, patch);
  return NextResponse.json({ ok: true, persisted: true });
}
