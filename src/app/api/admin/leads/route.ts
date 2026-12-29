import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/data';
import { isAdminAuthenticated } from '@/lib/admin-auth';

export const runtime = 'nodejs';

const BodySchema = z.object({
  id: z.string().min(1).max(80),
  status: z.enum(['new', 'qualified', 'visit', 'closed'])
});

export async function PATCH(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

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
    return NextResponse.json({ ok: false, persisted: false, message: 'demo_mode' });
  }

  const { error } = await admin.from('leads').update({ status: parsed.data.status }).eq('id', parsed.data.id);
  if (error) return NextResponse.json({ error: 'update_failed' }, { status: 500 });

  return NextResponse.json({ ok: true, persisted: true });
}
