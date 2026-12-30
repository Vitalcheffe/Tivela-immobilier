import { redirect } from 'next/navigation';
import { getAdminActor, requireAdminPermission, type AdminActor } from './admin-actor';
import type { AdminPermission } from './admin-permissions';

export async function isAdminAuthenticated(): Promise<boolean> {
  return Boolean(await getAdminActor());
}

export async function requireAdmin(): Promise<boolean> {
  return isAdminAuthenticated();
}

export async function requireAdminActor(permission: AdminPermission): Promise<AdminActor | null> {
  return requireAdminPermission(permission);
}

export async function requireAdminPage(permission: AdminPermission): Promise<AdminActor> {
  const actor = await getAdminActor();
  if (!actor) redirect('/admin/login');
  if (!(await requireAdminPermission(permission))) redirect('/admin/forbidden');
  return actor;
}
