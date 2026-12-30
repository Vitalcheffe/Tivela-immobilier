import { NextResponse } from 'next/server';
import { z } from 'zod';
import { saveLead } from '@/lib/leads';

export const runtime = 'nodejs';

const BodySchema = z.object({
  name: z.string().min(2).max(120).optional().nullable(),
  phone: z.string().min(6).max(30).optional().nullable(),
  email: z.string().email().max(160).optional().nullable(),
  interest: z.string().max(600).optional().nullable(),
  interest_property: z.string().max(120).optional().nullable(),
  source: z.enum(['web', 'whatsapp', 'preview', 'rdv', 'concierge', 'brochure', 'billing_upgrade', 'simulator'])
});

/** Enregistrement d'un lead depuis les formulaires publics (RDV, brochure, contact). */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const parsed = BodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  }

  const d = parsed.data;
  const hasContact = Boolean(d.phone || d.email);
  if (!hasContact && !d.interest) {
    return NextResponse.json({ error: 'missing_contact' }, { status: 400 });
  }

  try {
    const result = await saveLead({
      ...d,
      summary: d.interest?.slice(0, 180)
    });
    return NextResponse.json({ ok: true, saved: result.saved, id: result.id ?? null });
  } catch (e) {
    console.error('[leads]', e);
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }
}
