export const ADMIN_PERMISSIONS = [
  'listings.manage',
  'agencies.verify',
  'leads.manage',
  'users.manage',
  'analytics.view',
  'billing.manage',
  'content.manage',
  'staff.manage',
  'audit.view'
] as const;

export type AdminPermission = (typeof ADMIN_PERMISSIONS)[number];

export const ADMIN_PERMISSION_LABELS: Record<AdminPermission, string> = {
  'listings.manage': 'Annonces',
  'agencies.verify': 'Agences',
  'leads.manage': 'Leads',
  'users.manage': 'Comptes',
  'analytics.view': 'Analytics',
  'billing.manage': 'Facturation',
  'content.manage': 'Contenu',
  'staff.manage': 'Staff',
  'audit.view': 'Audit'
};

export function isAdminPermission(value: unknown): value is AdminPermission {
  return typeof value === 'string' && (ADMIN_PERMISSIONS as readonly string[]).includes(value);
}

export function staffHasPermission(
  staff: { isSuperAdmin: boolean; permissions: readonly string[]; status: string } | null,
  permission: AdminPermission
): boolean {
  if (!staff || staff.status !== 'active') return false;
  if (staff.isSuperAdmin) return true;
  return staff.permissions.includes(permission);
}

export const SUPER_ADMIN_EMAIL = 'amine@tivela.ma';

export function isPendingSuperAdminEmail(email: string | null | undefined): boolean {
  return (email ?? '').trim().toLowerCase() === SUPER_ADMIN_EMAIL;
}
