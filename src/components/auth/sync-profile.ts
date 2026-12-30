import { authRoleFromUnknown, type AuthRole } from './roles';

export async function syncLiveProfile(accessToken: string): Promise<{ role: AuthRole; agencyId: string | null } | null> {
  try {
    const res = await fetch('/api/auth/profile', {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/json' }
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { profile?: { role?: unknown; agencyId?: string | null } };
    const role = authRoleFromUnknown(body.profile?.role);
    if (!role) return null;
    return { role, agencyId: body.profile?.agencyId ?? null };
  } catch {
    return null;
  }
}
