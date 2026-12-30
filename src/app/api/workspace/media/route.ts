import { NextResponse } from 'next/server';
import sharp from 'sharp';
import { getSupabaseAdmin } from '@/lib/data';
import { jsonError, resolveActor } from '@/lib/rbac-auth';
import { canManageSupply } from '@/lib/listing-workflow';
import { missingRelation, ownsListing } from '@/lib/supply-store';

export const runtime = 'nodejs';

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_PDF_BYTES = 12 * 1024 * 1024;
const MAX_GALLERY = 12;

export async function POST(req: Request) {
  const actor = await resolveActor(req);
  if (!actor) return jsonError('unauthorized', 401);
  if (!canManageSupply(actor.role) && actor.role !== 'developer') return jsonError('forbidden', 403);

  const admin = getSupabaseAdmin();
  if (!admin) return jsonError('store_unavailable', 503);

  const form = await req.formData();
  const file = form.get('file');
  const listingId = String(form.get('listing_id') ?? '');
  const kind = String(form.get('kind') ?? 'image');
  if (!(file instanceof File) || !listingId) return jsonError('invalid_body', 400);

  if (actor.role === 'developer') {
    const { data: project, error } = await admin
      .from('developer_projects')
      .select('id, developer_user_id, gallery, publication_state')
      .eq('id', listingId)
      .maybeSingle();
    if (error && missingRelation(error.message)) return jsonError('migration_required', 503);
    if (!project || project.developer_user_id !== actor.userId) return jsonError('forbidden', 403);
    return storeFile(admin, actor.userId, listingId, file, kind, project.gallery, async (gallery, brochure) => {
      const patch = kind === 'brochure' ? { brochure_path: brochure } : { gallery };
      const updated = await admin.from('developer_projects').update(patch).eq('id', listingId);
      return !updated.error;
    });
  }

  const { data: listing, error } = await admin
    .from('properties')
    .select('id, owner_user_id, agency_id, gallery, listing_state')
    .eq('id', listingId)
    .maybeSingle();
  if (error && missingRelation(error.message)) return jsonError('migration_required', 503);
  if (!listing) return jsonError('not_found', 404);
  if (!ownsListing(listing, actor)) return jsonError('forbidden', 403);

  return storeFile(admin, actor.userId, listingId, file, 'image', listing.gallery, async (gallery) => {
    const updated = await admin.from('properties').update({ gallery }).eq('id', listingId);
    return !updated.error;
  });
}

async function storeFile(
  admin: NonNullable<ReturnType<typeof getSupabaseAdmin>>,
  userId: string,
  listingId: string,
  file: File,
  kind: string,
  galleryRaw: unknown,
  persist: (gallery: unknown[], brochure: string | null) => Promise<boolean>
) {
  const gallery = Array.isArray(galleryRaw) ? galleryRaw : [];
  if (kind !== 'brochure' && gallery.length >= MAX_GALLERY) return jsonError('gallery_full', 409);

  const bytes = Buffer.from(await file.arrayBuffer());
  let body: Buffer;
  let contentType: string;
  let ext: string;

  if (kind === 'brochure') {
    if (file.type !== 'application/pdf' || bytes.length > MAX_PDF_BYTES) return jsonError('invalid_file', 400);
    body = bytes;
    contentType = 'application/pdf';
    ext = 'pdf';
  } else {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || bytes.length > MAX_IMAGE_BYTES) {
      return jsonError('invalid_file', 400);
    }
    body = await sharp(bytes).rotate().resize({ width: 1920, height: 1920, fit: 'inside', withoutEnlargement: true }).webp({ quality: 78 }).toBuffer();
    contentType = 'image/webp';
    ext = 'webp';
  }

  const path = `${userId}/${listingId}/${Date.now().toString(36)}.${ext}`;
  const uploaded = await admin.storage.from('listing-media').upload(path, body, { contentType, upsert: false });
  if (uploaded.error) {
    console.error('[media] upload', uploaded.error);
    return jsonError('upload_failed', 503);
  }
  const base = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '');
  const url = `${base}/storage/v1/object/public/listing-media/${path}`;

  if (kind === 'brochure') {
    const ok = await persist(gallery, path);
    if (!ok) return jsonError('server_error', 500);
    return NextResponse.json({ ok: true, path, url });
  }

  const next = [
    ...gallery,
    { kind: 'photo', src: url, alt_fr: file.name, alt_en: file.name, alt_ar: file.name }
  ];
  const ok = await persist(next, null);
  if (!ok) return jsonError('server_error', 500);
  return NextResponse.json({ ok: true, url, gallery: next });
}
