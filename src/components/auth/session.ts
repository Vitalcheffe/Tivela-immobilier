import { authRoleFromUnknown, workspaceRoleFromAuth, type AuthRole } from './roles';

const ROLE_KEY = 'tivela-role';
const AUTH_ROLE_KEY = 'tivela-auth-role';
const PROFILE_KEY = 'tivela-auth-profile';

export interface StoredAuthProfile {
  fullName?: string;
  email?: string;
  city?: string;
  organization?: string;
  role: AuthRole;
  mode: 'live' | 'demo';
}

export function persistAuthSession(profile: StoredAuthProfile): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(ROLE_KEY, workspaceRoleFromAuth(profile.role));
  window.localStorage.setItem(AUTH_ROLE_KEY, profile.role);
  window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

export function readStoredAuthRole(): AuthRole | null {
  if (typeof window === 'undefined') return null;
  return authRoleFromUnknown(window.localStorage.getItem(AUTH_ROLE_KEY) ?? window.localStorage.getItem(ROLE_KEY));
}

export function workspacePath(role?: AuthRole | null): string {
  if (!role) return '/workspace';
  return `/workspace?role=${workspaceRoleFromAuth(role)}`;
}

/** Accept only internal relative paths. Reject protocol-relative and external URLs. */
export function safeInternalPath(value: string | null | undefined): string | null {
  if (!value) return null;
  if (!value.startsWith('/') || value.startsWith('//') || value.includes('://')) return null;
  return value;
}
