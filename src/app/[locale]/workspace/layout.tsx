import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { isSupabaseConfigured, getSupabaseAdmin } from '@/lib/data';
import { createServerSupabase } from '@/lib/supabase/server';
import { ensureUserProfile } from '@/lib/user-profile';
import { dashboardPathForRole, localizedPath, roleMayAccessPath } from '@/lib/auth-access';

export const dynamic = 'force-dynamic';

export default async function WorkspaceLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isSupabaseConfigured()) return children;

  const supabase = await createServerSupabase();
  const { data } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
  const user = data.user;
  if (!user) redirect(localizedPath(locale, '/login'));
  if (!user.email_confirmed_at) {
    redirect(`${localizedPath(locale, '/confirm-email')}?email=${encodeURIComponent(user.email ?? '')}`);
  }

  const admin = getSupabaseAdmin();
  if (!admin) redirect(localizedPath(locale, '/login'));

  const profile = await ensureUserProfile(admin, user);
  if (profile.status === 'suspended') redirect(localizedPath(locale, '/login'));
  if (profile.role === 'admin') redirect('/admin');

  const pathname = (await headers()).get('x-tivela-path') ?? localizedPath(locale, '/workspace');
  const home = localizedPath(locale, dashboardPathForRole(profile.role));
  if (pathname.endsWith('/workspace') || !roleMayAccessPath(profile.role, pathname)) {
    redirect(home);
  }

  return children;
}
