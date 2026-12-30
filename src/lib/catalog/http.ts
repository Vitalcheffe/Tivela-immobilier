import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/data';
import { jsonError, resolveActor, type RbacActor } from '@/lib/rbac-auth';
import { requireAdminActor } from '@/lib/admin-auth';
import { canIngestCatalog } from './auth';
import { MAX_BROCHURE_BYTES, MAX_IMPORT_BYTES } from './limits';
import { enqueueJob } from './jobs';
import { processCatalogJobs } from './process-jobs';

export async function requireCatalogActor(req: Request): Promise<RbacActor | NextResponse> {
  const actor = await resolveActor(req);
  if (!actor) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (!canIngestCatalog(actor.role)) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  return actor;
}

export async function signCatalogUpload(input: {
  ownerId: string;
  kind: 'brochure' | 'import';
  filename: string;
  bytes: number;
}) {
  const admin = getSupabaseAdmin();
  if (!admin) return { error: 'store_unavailable' as const, status: 503 };
  const max = input.kind === 'brochure' ? MAX_BROCHURE_BYTES : MAX_IMPORT_BYTES;
  if (input.bytes <= 0 || input.bytes > max) return { error: 'invalid_file' as const, status: 400 };
  const ext = input.kind === 'brochure' ? 'pdf' : input.filename.toLowerCase().endsWith('.xlsx') ? 'xlsx' : 'csv';
  if (input.kind === 'brochure' && !input.filename.toLowerCase().endsWith('.pdf')) return { error: 'invalid_file' as const, status: 400 };
  const path = `${input.ownerId}/inbox/${Date.now().toString(36)}.${ext}`;
  const signed = await admin.storage.from('listing-media').createSignedUploadUrl(path);
  if (signed.error || !signed.data) return { error: 'upload_failed' as const, status: 503 };
  return { path, token: signed.data.token, signedUrl: signed.data.signedUrl };
}

export async function startBrochureJob(input: {
  ownerUserId: string;
  agencyId: string | null;
  actorRole: string;
  path: string;
}) {
  const admin = getSupabaseAdmin();
  if (!admin) return jsonError('store_unavailable', 503);
  if (!input.path.startsWith(`${input.ownerUserId}/`)) return jsonError('forbidden', 403);
  const job = await enqueueJob(admin, {
    kind: 'brochure',
    ownerUserId: input.ownerUserId,
    agencyId: input.agencyId,
    actorRole: input.actorRole,
    payload: { path: input.path }
  });
  if (!job) return jsonError('migration_required', 503);
  void processCatalogJobs(admin, 'inline');
  return NextResponse.json({ ok: true, job });
}

export async function requireAdminCatalog() {
  return requireAdminActor('listings.manage');
}
