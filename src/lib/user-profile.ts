import type { SupabaseClient, User } from '@supabase/supabase-js';
import { slugify } from '@/app/api/admin/command-center';
import { isTivelaRole, type TivelaRole } from './rbac';
import { sanitizeSignupRole } from './signup-role';
import { isPendingSuperAdminEmail } from './admin-permissions';
import { sendWelcomeEmail } from './mail';

export interface EnsuredProfile {
  userId: string;
  role: TivelaRole;
  agencyId: string | null;
  email: string | null;
  status: 'active' | 'suspended';
}

function metaString(user: User, key: string): string | null {
  const value = user.user_metadata?.[key];
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

async function uniqueAgencySlug(admin: SupabaseClient, base: string): Promise<string> {
  const root = slugify(base) || 'agence';
  for (let i = 0; i < 8; i += 1) {
    const slug = i === 0 ? root : `${root}-${i + 1}`;
    const { data } = await admin.from('agencies').select('id').eq('slug', slug).maybeSingle();
    if (!data) return slug;
  }
  return `${root}-${Date.now().toString(36)}`;
}

async function ensureAgencyForOwner(
  admin: SupabaseClient,
  user: User,
  profileAgencyId: string | null
): Promise<string | null> {
  if (profileAgencyId) return profileAgencyId;

  const { data: owned } = await admin.from('agencies').select('id').eq('owner_id', user.id).maybeSingle();
  if (owned?.id) {
    await admin.from('user_profiles').update({ agency_id: owned.id }).eq('user_id', user.id);
    return owned.id as string;
  }

  const name = metaString(user, 'agency_name') || metaString(user, 'full_name') || user.email?.split('@')[0] || 'Agence';
  const city = metaString(user, 'city') || 'casablanca';
  const country = ['dubai', 'abu-dhabi', 'ras-al-khaimah', 'sharjah'].includes(city) ? 'AE' : 'MA';
  const slug = await uniqueAgencySlug(admin, name);

  const { data: created, error } = await admin
    .from('agencies')
    .insert({
      name,
      slug,
      city,
      country,
      owner_id: user.id,
      verified: true,
      is_demo: false,
      managed: false,
      suspended: false,
      account_tier: 'basic',
      plan_tier: 'starter',
      max_seats: 3
    })
    .select('id')
    .single();

  if (error || !created) {
    console.error('[profile] agency create', error);
    return null;
  }

  const agencyId = created.id as string;
  await admin.from('user_profiles').update({ agency_id: agencyId }).eq('user_id', user.id);
  if (user.email) {
    const { data: seat } = await admin
      .from('agency_seats')
      .select('id')
      .eq('agency_id', agencyId)
      .ilike('email', user.email)
      .maybeSingle();
    if (!seat) {
      await admin.from('agency_seats').insert({
        agency_id: agencyId,
        user_id: user.id,
        email: user.email,
        seat_role: 'owner',
        status: 'active'
      });
    }
  }
  return agencyId;
}

/**
 * Garantit une ligne user_profiles. Le rôle n'est pris des métadonnées
 * qu'à la création ; un profil existant n'est jamais promu.
 */
export async function ensureUserProfile(admin: SupabaseClient, user: User): Promise<EnsuredProfile> {
  const { data: existing } = await admin
    .from('user_profiles')
    .select('role, agency_id, email, status')
    .eq('user_id', user.id)
    .maybeSingle();

  let role: TivelaRole = isTivelaRole(existing?.role) ? existing.role : sanitizeSignupRole(user.user_metadata?.role);
  let agencyId = (existing?.agency_id as string | null) ?? null;
  const email = (existing?.email as string | null) ?? user.email ?? null;
  let status: 'active' | 'suspended' = existing?.status === 'suspended' ? 'suspended' : 'active';

  if (!existing) {
    const { error } = await admin.from('user_profiles').insert({
      user_id: user.id,
      role,
      display_name: metaString(user, 'full_name'),
      email
    });
    if (error) {
      const { data: raced } = await admin
        .from('user_profiles')
        .select('role, agency_id, email, status')
        .eq('user_id', user.id)
        .maybeSingle();
      if (raced && isTivelaRole(raced.role)) {
        role = raced.role;
        agencyId = (raced.agency_id as string | null) ?? null;
        status = raced.status === 'suspended' ? 'suspended' : 'active';
      } else {
        console.error('[profile] insert', error);
      }
    }
  }

  if (isPendingSuperAdminEmail(email) && role !== 'admin') {
    const { error: promoteError } = await admin.rpc('promote_super_admin', { p_email: email });
    if (!promoteError) {
      role = 'admin';
      status = 'active';
    }
  }

  if (role === 'agency_owner') {
    agencyId = await ensureAgencyForOwner(admin, user, agencyId);
  }

  const currentMetaRole = user.app_metadata?.tivela_role;
  if (currentMetaRole !== role) {
    const { error: metaError } = await admin.auth.admin.updateUserById(user.id, {
      app_metadata: { ...user.app_metadata, tivela_role: role }
    });
    if (metaError) console.error('[profile] app_metadata', metaError);
  }

  const welcomeSent = user.app_metadata?.tivela_welcome_sent === true;
  if (user.email_confirmed_at && email && !welcomeSent && status === 'active') {
    const metaLocale = metaString(user, 'locale');
    const welcome = await sendWelcomeEmail({
      to: email,
      name: metaString(user, 'full_name'),
      role,
      locale: metaLocale === 'ar' || metaLocale === 'en' ? metaLocale : 'fr'
    });
    if (welcome.sent) {
      const { error: welcomeError } = await admin.auth.admin.updateUserById(user.id, {
        app_metadata: { ...user.app_metadata, tivela_role: role, tivela_welcome_sent: true }
      });
      if (welcomeError) console.error('[profile] welcome flag', welcomeError);
    }
  }

  return { userId: user.id, role, agencyId, email, status };
}
