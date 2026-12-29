import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/data';

export const runtime = 'nodejs';

const BodySchema = z.object({
  id: z.string().min(1).max(80),
  status: z.enum(['new', 'qualified', 'visit', 'closed'])
});

/** PATCH /api/admin/leads — mise à jour du statut pipeline (Nouveau → Qualifié → Visite → Closé).
 *  Nécessite Supabase (clé service). En mode démo, répond ok:false sans persistance. */
export async function PATCH(req: Request) {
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
