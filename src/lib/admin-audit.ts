import { getSupabaseAdmin } from './data';
import type { AdminActor } from './admin-actor';

export async function writeAdminAudit(
  actor: AdminActor | null,
  action: string,
  targetType?: string,
  targetId?: string,
  metadata: Record<string, unknown> = {}
): Promise<void> {
  const admin = getSupabaseAdmin();
  if (!admin) return;
  const { error } = await admin.from('admin_audit_log').insert({
    actor_user_id: actor?.userId ?? null,
    actor_email: actor?.email ?? null,
    action,
    target_type: targetType ?? null,
    target_id: targetId ?? null,
    metadata
  });
  if (error) console.error('[admin-audit]', error);
}
