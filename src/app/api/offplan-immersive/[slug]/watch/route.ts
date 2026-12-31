import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/data';
import { saveLead } from '@/lib/leads';
import { clientIp, rateLimitedDurable } from '@/lib/rate-limit';
import { loadPublicImmersive } from '@/features/offplan-immersive/store';

export const runtime = 'nodejs';

const Schema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  email: z.string().email().max(160),
  phone: z.string().trim().min(6).max(30).optional(),
  locale: z.enum(['fr', 'en', 'ar']).optional()
});

export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (await rateLimitedDurable(`offplan-watch:${clientIp(req)}`, 8, 10 * 60 * 1000)) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
  }
  const parsed = Schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });
  const payload = await loadPublicImmersive(admin, slug);
  if (!payload) return NextResponse.json({ error: 'not_found' }, { status: 404 });

  await saveLead({
    name: parsed.data.name ?? null,
    email: parsed.data.email,
    phone: parsed.data.phone ?? null,
    interest: `chantier · ${payload.project.title}`,
    interest_property: slug,
    source: 'brochure',
    language: parsed.data.locale ?? 'fr'
  });

  const existing = await admin
    .from('programme_watchers')
    .select('id')
    .eq('project_id', payload.project.id)
    .ilike('email', parsed.data.email)
    .maybeSingle();
  if (!existing.data) {
    await admin.from('programme_watchers').insert({
      project_id: payload.project.id,
      email: parsed.data.email,
      phone: parsed.data.phone ?? null,
      locale: parsed.data.locale ?? 'fr',
      source: 'progress'
    });
  }
  return NextResponse.json({ ok: true });
}
