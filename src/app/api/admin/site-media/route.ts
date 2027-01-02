import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/data';
import { requireAdminActor } from '@/lib/admin-auth';
import { writeAdminAudit } from '@/lib/admin-audit';

export const runtime = 'nodejs';

/* ------------------------------------------------------------------ */
/* Envoi des médias de l'accueil (film + affiche) dans `site-media`.    */
/* Seul le staff avec `content.manage` peut écrire ; la lecture du      */
/* bucket est publique. Les fichiers sont servis tels quels : on borne  */
/* type et taille.                                                      */
/* ------------------------------------------------------------------ */

const MAX_BYTES = 25 * 1024 * 1024;
const KINDS: Record<string, { mime: string[]; ext: string }> = {
  'video-portrait': { mime: ['video/mp4', 'video/webm'], ext: 'mp4' },
  'video-landscape': { mime: ['video/mp4', 'video/webm'], ext: 'mp4' },
  'poster-portrait': { mime: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'], ext: 'jpg' },
  'poster-landscape': { mime: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'], ext: 'jpg' }
};

const NameSchema = z.string().regex(/^[a-z0-9][a-z0-9-]{0,60}$/);

export async function POST(req: Request) {
  const actor = await requireAdminActor('content.manage');
  if (!actor) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });

  const form = await req.formData();
  const file = form.get('file');
  const kind = String(form.get('kind') ?? '');
  const name = NameSchema.safeParse(String(form.get('name') ?? ''));
  const spec = KINDS[kind];
  if (!(file instanceof File) || !spec || !name.success) {
    return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  }
  if (file.size > MAX_BYTES) return NextResponse.json({ error: 'file_too_large' }, { status: 413 });
  const type = (file.type || '').split(';')[0].trim().toLowerCase();
  if (!spec.mime.includes(type)) return NextResponse.json({ error: 'unsupported_type' }, { status: 415 });

  const path = `hero/${name.data}/${kind}.${type === 'video/webm' ? 'webm' : spec.ext}`;
  const bytes = new Uint8Array(await file.arrayBuffer());
  const { error } = await admin.storage.from('site-media').upload(path, bytes, {
    contentType: type,
    upsert: true,
    cacheControl: '3600'
  });
  if (error) return NextResponse.json({ error: 'upload_failed', detail: error.message }, { status: 502 });

  const base = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
  const url = `${base}/storage/v1/object/public/site-media/${path}`;
  await writeAdminAudit(actor, 'site_media.upload', 'site-media', path, { kind, bytes: file.size, type });
  return NextResponse.json({ ok: true, path, url, bytes: file.size });
}
