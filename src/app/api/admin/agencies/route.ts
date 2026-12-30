import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/data';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { loadAdminAgencies, updateDemoAgency } from '../command-center';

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
  if (!(await isAdminAuthenticated())) return unauthorized();
  const payload = await loadAdminAgencies();
  return NextResponse.json(payload);
}

export async function PATCH(req: Request) {
  if (!(await isAdminAuthenticated())) return unauthorized();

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
    const patch: { verified?: boolean; max_seats?: number } = {};
    if (parsed.data.verified !== undefined) patch.verified = parsed.data.verified;
    if (parsed.data.max_seats !== undefined) patch.max_seats = parsed.data.max_seats;
    const updated = updateDemoAgency(parsed.data.id, patch);
    if (!updated) return NextResponse.json({ error: 'not_found' }, { status: 404 });
    return NextResponse.json({ ok: true, persisted: false, message: 'demo_mode' });
  }

  const patch: { verified?: boolean; max_seats?: number } = {};
  if (parsed.data.verified !== undefined) patch.verified = parsed.data.verified;
  if (parsed.data.max_seats !== undefined) patch.max_seats = parsed.data.max_seats;

  const { error } = await admin.from('agencies').update(patch).eq('id', parsed.data.id);
  if (error) return NextResponse.json({ error: 'update_failed' }, { status: 500 });

  return NextResponse.json({ ok: true, persisted: true });
}
