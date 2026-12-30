export type WorkspaceRole = 'seller' | 'agent' | 'agency' | 'developer' | 'buyer';

export const AUTH_ROLES = ['buyer', 'seller', 'agent', 'agency_owner', 'developer'] as const;

export type AuthRole = (typeof AUTH_ROLES)[number];

export const ROLE_TO_WORKSPACE: Record<AuthRole, WorkspaceRole> = {
  buyer: 'buyer',
  seller: 'seller',
  agent: 'agent',
  agency_owner: 'agency',
  developer: 'developer'
};

export function isAuthRole(value: unknown): value is AuthRole {
  return typeof value === 'string' && (AUTH_ROLES as readonly string[]).includes(value);
}

export function workspaceRoleFromAuth(role: AuthRole): WorkspaceRole {
  return ROLE_TO_WORKSPACE[role];
}

export function authRoleFromUnknown(value: unknown): AuthRole | null {
  if (isAuthRole(value)) return value;
  if (value === 'agency') return 'agency_owner';
  if (value === 'agency_member') return 'agency_owner';
  return null;
}

export function isProfessionalRole(role: AuthRole): boolean {
  return role === 'agent' || role === 'agency_owner' || role === 'developer';
}
