import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';
import { dashboardPathForRole, localizedPath, safeInternalPath } from '@/lib/auth-access';
import { getSupabaseAdmin } from '@/lib/data';
import { ensureUserProfile } from '@/lib/user-profile';

export const runtime = 'nodejs';

export async function GET(req: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const type = url.searchParams.get('type');
  const fallback =
    type === 'recovery' ? localizedPath(locale, '/reset-password') : localizedPath(locale, '/workspace');
  const next = safeInternalPath(url.searchParams.get('next'), fallback);
  const fail = new URL(localizedPath(locale, '/login'), url.origin);
  fail.searchParams.set('error', 'auth_callback');

  const supabase = await createServerSupabase();
  if (!supabase || !code) {
    return NextResponse.redirect(fail);
  }

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return NextResponse.redirect(fail);
  }

  const { data } = await supabase.auth.getUser();
  if (data.user) {
    const admin = getSupabaseAdmin();
    if (admin) {
      const profile = await ensureUserProfile(admin, data.user);
      if (type !== 'recovery' && next.endsWith('/workspace')) {
        const home =
          profile.role === 'admin' ? '/admin' : localizedPath(locale, dashboardPathForRole(profile.role));
        return NextResponse.redirect(new URL(home, url.origin));
      }
    }
  }

  return NextResponse.redirect(new URL(next, url.origin));
}
