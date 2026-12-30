import { getSupabaseAdmin } from './data';
import { createServerSupabase } from './supabase/server';
import {
  ADMIN_PERMISSIONS,
  isPendingSuperAdminEmail,
  staffHasPermission,
  type AdminPermission
} from './admin-permissions';

export interface AdminActor {
  userId: string;
  email: string;
  staffId: string;
  roleSlug: string;
  isSuperAdmin: boolean;
  permissions: AdminPermission[];
  status: string;
}

async function promoteIfNeeded(email: string, user: { id: string; app_metadata?: Record<string, unknown> }): Promise<void> {
  if (!isPendingSuperAdminEmail(email)) return;
  const admin = getSupabaseAdmin();
  if (!admin) return;

  const { data: existing } = await admin
    .from('admin_staff')
    .select('id, status, role_id')
    .eq('user_id', user.id)
    .maybeSingle();
  if (existing?.status === 'active') {
    const { data: role } = await admin.from('admin_roles').select('is_super_admin').eq('id', existing.role_id).maybeSingle();
    if (role?.is_super_admin) return;
  }

  await admin.rpc('promote_super_admin', { p_email: email });
  await admin.auth.admin.updateUserById(user.id, {
    app_metadata: { ...(user.app_metadata ?? {}), tivela_role: 'admin', tivela_admin: true }
  });
}

export async function getAdminActor(): Promise<AdminActor | null> {
  const supabase = await createServerSupabase();
  const admin = getSupabaseAdmin();
  if (!supabase || !admin) return null;

  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user?.email || !user.email_confirmed_at) return null;

  await promoteIfNeeded(user.email, user);

  const { data: staff } = await admin
    .from('admin_staff')
    .select('id, email, status, role_id, user_id')
    .eq('user_id', user.id)
    .maybeSingle();

  let row = staff;
  if (!row) {
    const { data: byEmail } = await admin
      .from('admin_staff')
      .select('id, email, status, role_id, user_id')
      .ilike('email', user.email)
      .maybeSingle();
    row = byEmail;
    if (row && !row.user_id) {
      await admin.from('admin_staff').update({ user_id: user.id, status: 'active' }).eq('id', row.id);
      row = { ...row, user_id: user.id, status: 'active' };
    }
  }

  if (!row || row.status !== 'active') return null;

  const { data: role } = await admin
    .from('admin_roles')
    .select('slug, is_super_admin')
    .eq('id', row.role_id)
    .maybeSingle();
  if (!role) return null;

  let permissions: AdminPermission[] = [];
  if (role.is_super_admin) {
    permissions = [...ADMIN_PERMISSIONS];
  } else {
    const { data: grants } = await admin
      .from('admin_role_permissions')
      .select('permission_key')
      .eq('role_id', row.role_id);
    permissions = (grants ?? [])
      .map((grant) => grant.permission_key)
      .filter((key): key is AdminPermission => (ADMIN_PERMISSIONS as readonly string[]).includes(key));
  }

  return {
    userId: user.id,
    email: user.email,
    staffId: row.id as string,
    roleSlug: role.slug as string,
    isSuperAdmin: Boolean(role.is_super_admin),
    permissions,
    status: row.status as string
  };
}

export async function requireAdminPermission(permission: AdminPermission): Promise<AdminActor | null> {
  const actor = await getAdminActor();
  if (!staffHasPermission(actor, permission)) return null;
  return actor;
}
