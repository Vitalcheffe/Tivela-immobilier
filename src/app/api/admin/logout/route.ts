import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';
import { getAdminActor } from '@/lib/admin-actor';
import { writeAdminAudit } from '@/lib/admin-audit';
import { ADMIN_COOKIE } from '@/lib/admin-session';

export const runtime = 'nodejs';

export async function POST() {
  const actor = await getAdminActor();
  if (actor) await writeAdminAudit(actor, 'admin.logout');
  const supabase = await createServerSupabase();
  if (supabase) await supabase.auth.signOut();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, '', { httpOnly: true, path: '/', maxAge: 0 });
  return res;
}
