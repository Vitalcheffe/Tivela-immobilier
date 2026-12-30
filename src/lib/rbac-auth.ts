import { cookies } from 'next/headers';
import { getSupabaseAdmin, isSupabaseConfigured } from './data';
import { ADMIN_COOKIE, verifyAdminSessionToken } from './admin-session';
import { isTivelaRole, type TivelaRole } from './rbac';
import { DEMO_ACTORS, type RbacActor } from './rbac-store';
import { ensureUserProfile } from './user-profile';
import { createServerSupabase } from './supabase/server';

export type { RbacActor };

function header(req: Request, name: string): string | null {
  const value = req.headers.get(name);
  return value && value.trim() ? value.trim() : null;
}

function queryParam(req: Request, name: string): string | null {
  try {
    const value = new URL(req.url).searchParams.get(name);
    return value && value.trim() ? value.trim() : null;
  } catch {
    return null;
  }
}

async function adminCookieValid(): Promise<boolean> {
  const store = await cookies();
  return verifyAdminSessionToken(store.get(ADMIN_COOKIE)?.value);
}

function demoActorFromRequest(req: Request): RbacActor {
  const roleRaw = header(req, 'x-tivela-role') ?? queryParam(req, 'as') ?? 'agency_owner';
  const role: TivelaRole = isTivelaRole(roleRaw) ? roleRaw : 'agency_owner';
  const fallback = DEMO_ACTORS[role];
  const userId = header(req, 'x-tivela-user-id') ?? queryParam(req, 'user_id') ?? fallback.userId;
  const agencyId = header(req, 'x-tivela-agency-id') ?? queryParam(req, 'agency_id') ?? fallback.agencyId;
  return {
    userId,
    role,
    agencyId: agencyId ?? null,
    email: fallback.email,
    mode: 'demo'
  };
}

async function liveUserFromRequest(req: Request) {
  const admin = getSupabaseAdmin();
  if (!admin) return null;

  const auth = header(req, 'authorization');
  if (auth?.toLowerCase().startsWith('bearer ')) {
    const token = auth.slice(7).trim();
    if (token) {
      const { data, error } = await admin.auth.getUser(token);
      if (!error && data.user) return data.user;
    }
  }

  const supabase = await createServerSupabase();
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}

async function liveActorFromRequest(req: Request): Promise<RbacActor | null> {
  const admin = getSupabaseAdmin();
  if (!admin) return null;
  const user = await liveUserFromRequest(req);
  if (!user) return null;
  if (!user.email_confirmed_at) return null;

  const profile = await ensureUserProfile(admin, user);
  if (profile.status === 'suspended') return null;
  return {
    userId: profile.userId,
    role: profile.role,
    agencyId: profile.agencyId,
    email: profile.email,
    mode: 'live'
  };
}

/**
 * Résout l'acteur RBAC.
 * - Cookie admin signé → admin
 * - Bearer Supabase (mode live) → profil user_profiles
 * - Mode démo (Supabase non configuré) → en-têtes x-tivela-* ou identité démo
 */
export async function resolveActor(req: Request): Promise<RbacActor | null> {
  const { getAdminActor } = await import('./admin-actor');
  const staff = await getAdminActor();
  if (staff) {
    return {
      userId: staff.userId,
      role: 'admin',
      agencyId: header(req, 'x-tivela-agency-id'),
      email: staff.email,
      mode: 'live'
    };
  }

  if (await adminCookieValid()) {
    return null;
  }

  if (isSupabaseConfigured()) {
    return liveActorFromRequest(req);
  }

  return demoActorFromRequest(req);
}

export function jsonError(code: string, status: number): Response {
  return Response.json({ error: code }, { status });
}

export async function readJsonBody(req: Request): Promise<{ ok: true; body: unknown } | { ok: false; response: Response }> {
  try {
    const body = await req.json();
    return { ok: true, body };
  } catch {
    return { ok: false, response: jsonError('invalid_json', 400) };
  }
}
