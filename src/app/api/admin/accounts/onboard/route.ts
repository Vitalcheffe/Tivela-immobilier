import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/data';
import { requireAdminActor } from '@/lib/admin-auth';
import { writeAdminAudit } from '@/lib/admin-audit';
import { slugify } from '@/app/api/admin/command-center';
import { sendAgencyInviteEmail } from '@/lib/mail';

export const runtime = 'nodejs';

const BodySchema = z.object({
  kind: z.enum(['agency', 'developer']),
  org_name: z.string().trim().min(2).max(120),
  owner_email: z.string().trim().email().max(160),
  owner_name: z.string().trim().min(2).max(120),
  city: z.string().trim().min(2).max(80),
  country: z.enum(['MA', 'AE'])
});

export async function POST(req: Request) {
  const actor = await requireAdminActor('users.manage');
  if (!actor) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }
  const parsed = BodySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });

  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });

  const site = (process.env.NEXT_PUBLIC_SITE_URL || 'https://tivela.ma').replace(/\/$/, '');
  const invited = await admin.auth.admin.inviteUserByEmail(parsed.data.owner_email, {
    data: {
      full_name: parsed.data.owner_name,
      role: parsed.data.kind === 'agency' ? 'agency_owner' : 'developer',
      agency_name: parsed.data.org_name,
      city: parsed.data.city
    },
    redirectTo: `${site}/fr/auth/callback?next=/fr/reset-password`
  });
  if (invited.error || !invited.data.user) {
    return NextResponse.json({ error: 'invite_failed', message: invited.error?.message ?? 'invite_failed' }, { status: 502 });
  }

  const userId = invited.data.user.id;
  const role = parsed.data.kind === 'agency' ? 'agency_owner' : 'developer';
  let agencyId: string | null = null;

  if (parsed.data.kind === 'agency') {
    const slug = `${slugify(parsed.data.org_name)}-${Date.now().toString(36)}`;
    const { data: agency, error } = await admin
      .from('agencies')
      .insert({
        name: parsed.data.org_name,
        slug,
        city: parsed.data.city,
        country: parsed.data.country,
        owner_id: userId,
        verified: true,
        is_demo: false,
        managed: true,
        suspended: false,
        account_tier: 'premium',
        plan_tier: 'enterprise',
        max_seats: 15
      })
      .select('id')
      .single();
    if (error || !agency) return NextResponse.json({ error: 'org_create_failed' }, { status: 500 });
    agencyId = agency.id as string;
  }

  await admin.from('user_profiles').upsert({
    user_id: userId,
    role,
    display_name: parsed.data.owner_name,
    email: parsed.data.owner_email.toLowerCase(),
    agency_id: agencyId,
    status: 'active',
    account_tier: 'premium',
    managed: true
  });

  await writeAdminAudit(actor, 'users.onboard', parsed.data.kind, userId, {
    email: parsed.data.owner_email,
    org: parsed.data.org_name
  });

  await sendAgencyInviteEmail({
    to: parsed.data.owner_email,
    orgName: parsed.data.org_name,
    kind: parsed.data.kind
  });

  return NextResponse.json({ ok: true, user_id: userId, agency_id: agencyId });
}
