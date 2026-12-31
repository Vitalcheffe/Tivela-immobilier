import { randomBytes } from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/data';
import { saveLead } from '@/lib/leads';
import { clientIp, rateLimitedDurable } from '@/lib/rate-limit';
import { loadPublicImmersive } from '@/features/offplan-immersive/store';

export const runtime = 'nodejs';

const Schema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().email().max(160),
  phone: z.string().trim().min(6).max(30),
  locale: z.enum(['fr', 'en', 'ar']).optional()
});

export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (await rateLimitedDurable(`offplan-docs:${clientIp(req)}`, 6, 10 * 60 * 1000)) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
  }
  const parsed = Schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });
  const payload = await loadPublicImmersive(admin, slug);
  if (!payload) return NextResponse.json({ error: 'not_found' }, { status: 404 });

  const lead = await saveLead({
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone,
    interest: `documents · ${payload.project.title}`,
    interest_property: slug,
    source: 'brochure',
    language: parsed.data.locale ?? 'fr'
  });

  const token = randomBytes(24).toString('hex');
  await admin.from('programme_document_grants').insert({
    project_id: payload.project.id,
    lead_id: lead.id ?? null,
    email: parsed.data.email,
    token
  });

  const docs = await admin
    .from('programme_documents')
    .select('id, kind, title_fr, title_en, title_ar, storage_path, public_url, gated')
    .eq('project_id', payload.project.id);

  const files = [];
  for (const doc of docs.data ?? []) {
    let url = (doc.public_url as string | null) ?? null;
    if (!url && doc.storage_path) {
      const signed = await admin.storage.from('listing-media').createSignedUrl(String(doc.storage_path), 60 * 30);
      url = signed.data?.signedUrl ?? null;
    }
    if (!url && doc.kind === 'brochure' && payload.project.brochure_path) {
      const signed = await admin.storage.from('listing-media').createSignedUrl(payload.project.brochure_path, 60 * 30);
      url = signed.data?.signedUrl ?? payload.project.brochure_url;
    }
    files.push({
      id: doc.id,
      kind: doc.kind,
      title_fr: doc.title_fr,
      title_en: doc.title_en,
      title_ar: doc.title_ar,
      url
    });
  }

  if (!files.length && payload.project.brochure_path) {
    const signed = await admin.storage.from('listing-media').createSignedUrl(payload.project.brochure_path, 60 * 30);
    files.push({
      id: 'brochure',
      kind: 'brochure',
      title_fr: 'Brochure',
      title_en: 'Brochure',
      title_ar: 'الكتيّب',
      url: signed.data?.signedUrl ?? payload.project.brochure_url
    });
  }

  return NextResponse.json({ ok: true, token, files: files.filter((file) => file.url) });
}
