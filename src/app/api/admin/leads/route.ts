import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/data';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { loadAdminLeads } from '../command-center';

export const runtime = 'nodejs';

const BodySchema = z.object({
  id: z.string().min(1).max(80),
  status: z.enum(['new', 'contacted', 'qualified', 'visit', 'closed'])
});

function unauthorized() {
  return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
}

export async function GET() {
  if (!(await isAdminAuthenticated())) return unauthorized();
  const payload = await loadAdminLeads();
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
    // Aucun repli démo : sans base, le statut d'un lead réel ne peut pas être persisté.
    return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });
  }

  const { error } = await admin.from('leads').update({ status: parsed.data.status }).eq('id', parsed.data.id);
  if (error) {
    const constraint = /check|constraint|status/i.test(error.message);
    if (constraint && parsed.data.status === 'contacted') {
      return NextResponse.json(
        {
          error: 'status_constraint',
          message: 'Database status check does not yet allow contacted. Apply the leads status migration or use qualified.'
        },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: 'update_failed' }, { status: 500 });
  }

  return NextResponse.json({ ok: true, persisted: true });
}
