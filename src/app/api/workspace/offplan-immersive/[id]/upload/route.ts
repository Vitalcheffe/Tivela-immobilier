import { NextResponse } from 'next/server';
import sharp from 'sharp';
import { getSupabaseAdmin } from '@/lib/data';
import { jsonError, resolveActor } from '@/lib/rbac-auth';
import { loadOwnedProject } from '@/features/offplan-immersive/store';

export const runtime = 'nodejs';

const MAX_IMAGE = 8 * 1024 * 1024;
const MAX_VIDEO = 50 * 1024 * 1024;
const MAX_PDF = 12 * 1024 * 1024;

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const actor = await resolveActor(req);
  if (!actor) return jsonError('unauthorized', 401);
  if (actor.role !== 'developer') return jsonError('forbidden', 403);
  const admin = getSupabaseAdmin();
  if (!admin) return jsonError('store_unavailable', 503);
  const { id } = await params;
  const owned = await loadOwnedProject(admin, id, actor.userId);
  if (!owned) return jsonError('not_found', 404);

  const form = await req.formData();
  const file = form.get('file');
  const kind = String(form.get('kind') ?? 'plan');
  if (!(file instanceof File)) return jsonError('invalid_file', 400);

  const bytes = Buffer.from(await file.arrayBuffer());
  let body: Buffer = bytes;
  let contentType = file.type;
  let ext = 'bin';

  if (kind === 'video') {
    if (!['video/mp4', 'video/webm'].includes(file.type) || bytes.length > MAX_VIDEO) return jsonError('invalid_file', 400);
    ext = file.type === 'video/webm' ? 'webm' : 'mp4';
  } else if (kind === 'document' || kind === 'plan_pdf') {
    if (file.type !== 'application/pdf' || bytes.length > MAX_PDF) return jsonError('invalid_file', 400);
    contentType = 'application/pdf';
    ext = 'pdf';
  } else {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || bytes.length > MAX_IMAGE) {
      return jsonError('invalid_file', 400);
    }
    const image = sharp(bytes).rotate();
    const meta = await image.metadata();
    body = await image.resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
    contentType = 'image/webp';
    ext = 'webp';
    const path = `${actor.userId}/${id}/immersive/${Date.now().toString(36)}.${ext}`;
    const uploaded = await admin.storage.from('listing-media').upload(path, body, { contentType, upsert: false });
    if (uploaded.error) return jsonError('upload_failed', 503);
    const base = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '');
    const url = `${base}/storage/v1/object/public/listing-media/${path}`;

    if (kind === 'plan') {
      const planKind = String(form.get('planKind') ?? 'masterplan') === 'floor' ? 'floor' : 'masterplan';
      const label = String(form.get('label') ?? (planKind === 'floor' ? 'Plan d’étage' : 'Plan de masse'));
      const inserted = await admin
        .from('programme_plan_sheets')
        .insert({
          project_id: id,
          kind: planKind,
          floor_label: String(form.get('floor') ?? '') || null,
          image_url: url,
          image_width: meta.width ?? null,
          image_height: meta.height ?? null,
          label_fr: label,
          label_en: label,
          label_ar: label,
          source: 'upload'
        })
        .select('id')
        .single();
      if (inserted.error) return jsonError('server_error', 500);
      return NextResponse.json({ ok: true, url, path, sheetId: inserted.data.id });
    }

    if (kind === 'progress') {
      return NextResponse.json({ ok: true, url, path });
    }

    if (kind === 'photo360' || kind === 'gallery' || kind === 'poster' || kind === 'logo') {
      if (kind !== 'logo') {
        await admin.from('programme_media').insert({
          project_id: id,
          kind: kind === 'photo360' ? 'photo360' : kind === 'poster' ? 'poster' : 'gallery',
          url,
          title_fr: file.name,
          title_en: file.name,
          title_ar: file.name
        });
      } else {
        await admin.from('developer_projects').update({ brand_logo_url: url }).eq('id', id);
      }
      return NextResponse.json({ ok: true, url, path });
    }

    return NextResponse.json({ ok: true, url, path });
  }

  const path = `${actor.userId}/${id}/immersive/${Date.now().toString(36)}.${ext}`;
  const uploaded = await admin.storage.from('listing-media').upload(path, body, { contentType, upsert: false });
  if (uploaded.error) return jsonError('upload_failed', 503);
  const base = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '');
  const url = `${base}/storage/v1/object/public/listing-media/${path}`;

  if (kind === 'video') {
    await admin.from('programme_media').insert({
      project_id: id,
      kind: 'drone_mp4',
      url,
      title_fr: file.name,
      title_en: file.name,
      title_ar: file.name
    });
    await admin.from('developer_projects').update({ hero_video_url: url }).eq('id', id);
  }

  if (kind === 'plan_pdf') {
    const planKind = String(form.get('planKind') ?? 'floor') === 'masterplan' ? 'masterplan' : 'floor';
    const inserted = await admin
      .from('programme_plan_sheets')
      .insert({
        project_id: id,
        kind: planKind,
        image_url: url,
        pdf_url: url,
        label_fr: file.name,
        label_en: file.name,
        label_ar: file.name,
        source: 'pdf'
      })
      .select('id')
      .single();
    if (inserted.error) return jsonError('server_error', 500);
    return NextResponse.json({ ok: true, url, path, sheetId: inserted.data.id });
  }

  return NextResponse.json({ ok: true, url, path });
}
