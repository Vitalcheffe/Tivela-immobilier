import { cookies } from 'next/headers';
import { ADMIN_COOKIE, verifyAdminSessionToken } from './admin-session';

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  return verifyAdminSessionToken(store.get(ADMIN_COOKIE)?.value);
}

export async function requireAdmin(): Promise<boolean> {
  return isAdminAuthenticated();
}
