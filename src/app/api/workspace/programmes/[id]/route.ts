import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/data';
import { jsonError, resolveActor } from '@/lib/rbac-auth';
import { autoPublishFor, loadPublisherFlags, missingRelation } from '@/lib/supply-store';
import { notifyListingState } from '@/lib/supply-mail';

export const runtime = 'nodejs';

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const actor = await resolveActor(req);
  if (!actor) return jsonError('unauthorized', 401);
  if (actor.role !== 'developer') return jsonError('forbidden', 403);
  const { id } = await params;
  const admin = getSupabaseAdmin();
  if (!admin) return jsonError('store_unavailable', 503);

  const { data: row, error } = await admin
    .from('developer_projects')
    .select('id, title, developer_user_id, publication_state')
    .eq('id', id)
    .maybeSingle();
  if (error && missingRelation(error.message)) return jsonError('migration_required', 503);
  if (!row || row.developer_user_id !== actor.userId) return jsonError('not_found', 404);
  if (row.publication_state === 'published') return NextResponse.json({ ok: true, publication_state: 'published' });

  const flags = await loadPublisherFlags(admin, actor.userId, null);
  if (autoPublishFor('developer', flags.profile, null)) {
    const updated = await admin
      .from('developer_projects')
      .update({ publication_state: 'published', status: 'launching', published_at: new Date().toISOString(), rejection_reason: null })
      .eq('id', id);
    if (updated.error) return jsonError('server_error', 500);
    await notifyListingState({ to: flags.profile?.email ?? actor.email, title: row.title, state: 'published' });
    return NextResponse.json({ ok: true, publication_state: 'published' });
  }

  const updated = await admin
    .from('developer_projects')
    .update({ publication_state: 'submitted', submitted_at: new Date().toISOString(), rejection_reason: null })
    .eq('id', id);
  if (updated.error) return jsonError('server_error', 500);
  await notifyListingState({ to: flags.profile?.email ?? actor.email, title: row.title, state: 'submitted' });
  return NextResponse.json({ ok: true, publication_state: 'submitted' });
}
