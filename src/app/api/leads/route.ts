import { NextResponse } from 'next/server';
import { z } from 'zod';
import { saveLead } from '@/lib/leads';

export const runtime = 'nodejs';

const emptyToNull = (value: unknown) => (typeof value === 'string' && value.trim() === '' ? null : value);

const BodySchema = z.object({
  name: z.preprocess(emptyToNull, z.string().min(2).max(120).optional().nullable()),
  phone: z.preprocess(emptyToNull, z.string().min(6).max(30).optional().nullable()),
  email: z.preprocess(emptyToNull, z.string().email().max(160).optional().nullable()),
  interest: z.preprocess(
    (value) => (typeof value === 'string' ? value.slice(0, 600) : emptyToNull(value)),
    z.string().max(600).optional().nullable()
  ),
  interest_property: z.preprocess(emptyToNull, z.string().max(120).optional().nullable()),
  source: z.enum(['web', 'whatsapp', 'preview', 'rdv', 'concierge', 'brochure', 'billing_upgrade', 'simulator']),
  company: z.string().max(120).optional().nullable()
});

const hits = new Map<string, number[]>();

function clientIp(req: Request): string {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
}

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((at) => now - at < 10 * 60 * 1000);
  if (recent.length >= 8) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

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
  if (d.company?.trim()) {
    return NextResponse.json({ ok: true, saved: true });
  }
  if (rateLimited(clientIp(req))) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
  }
  const hasContact = Boolean(d.phone || d.email);
  if (!hasContact) {
    return NextResponse.json({ error: 'missing_contact' }, { status: 400 });
  }

  try {
    const result = await saveLead({
      name: d.name,
      phone: d.phone,
      email: d.email,
      interest: d.interest,
      interest_property: d.interest_property,
      source: d.source,
      summary: d.interest?.slice(0, 180)
    });
    if (!result.saved) {
      return NextResponse.json({ error: 'not_saved' }, { status: 503 });
    }
    return NextResponse.json({ ok: true, saved: true, id: result.id ?? null });
  } catch (e) {
    console.error('[leads]', e);
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }
}
