import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/data';
import { requireAdminActor } from '@/lib/admin-auth';
import { writeAdminAudit } from '@/lib/admin-audit';
import { ADMIN_PERMISSIONS, isAdminPermission } from '@/lib/admin-permissions';
import { sendAgencyInviteEmail } from '@/lib/mail';

export const runtime = 'nodejs';

const InviteSchema = z.object({
  email: z.string().trim().email().max(160),
  super_admin: z.boolean().optional(),
  role_name: z.string().trim().min(2).max(80).optional(),
  permissions: z.array(z.string()).optional()
});

const PatchSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(['active', 'suspended']).optional(),
  role_id: z.string().uuid().optional()
});

export async function GET() {
  if (!(await requireAdminActor('staff.manage'))) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });

  const [{ data: staff }, { data: roles }, { data: grants }] = await Promise.all([
    admin.from('admin_staff').select('id, user_id, email, role_id, status, created_at').order('created_at', { ascending: false }),
    admin.from('admin_roles').select('id, slug, name, is_super_admin').order('name'),
    admin.from('admin_role_permissions').select('role_id, permission_key')
  ]);

  return NextResponse.json({
    ok: true,
    staff: staff ?? [],
    roles: roles ?? [],
    grants: grants ?? [],
    permissions: ADMIN_PERMISSIONS
  });
}

export async function POST(req: Request) {
  const actor = await requireAdminActor('staff.manage');
  if (!actor) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (!actor.isSuperAdmin) return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }
  const parsed = InviteSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });

  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });

  let roleId: string | null = null;
  if (parsed.data.super_admin) {
    const { data: role } = await admin.from('admin_roles').select('id').eq('slug', 'super_admin').maybeSingle();
    roleId = (role?.id as string | undefined) ?? null;
  } else {
    const permissions = (parsed.data.permissions ?? []).filter(isAdminPermission);
    if (!parsed.data.role_name || permissions.length === 0) {
      return NextResponse.json({ error: 'invalid_role' }, { status: 400 });
    }
    const slug = `custom-${Date.now().toString(36)}`;
    const { data: role, error } = await admin
      .from('admin_roles')
      .insert({ slug, name: parsed.data.role_name, is_super_admin: false })
      .select('id')
      .single();
    if (error || !role) return NextResponse.json({ error: 'role_create_failed' }, { status: 500 });
    roleId = role.id as string;
    await admin.from('admin_role_permissions').insert(permissions.map((permission_key) => ({ role_id: roleId, permission_key })));
  }
  if (!roleId) return NextResponse.json({ error: 'role_missing' }, { status: 500 });

  const email = parsed.data.email.toLowerCase();
  const site = (process.env.NEXT_PUBLIC_SITE_URL || 'https://tivela.ma').replace(/\/$/, '');
  const { data: existingUsers } = await admin.auth.admin.listUsers({ page: 1, perPage: 200 });
  const existing = existingUsers?.users.find((user) => user.email?.toLowerCase() === email);

  let userId = existing?.id ?? null;
  if (!existing) {
    const invited = await admin.auth.admin.inviteUserByEmail(email, {
      redirectTo: `${site}/fr/auth/callback?next=/admin`
    });
    if (invited.error) {
      return NextResponse.json({ error: 'invite_failed', message: invited.error.message }, { status: 502 });
    }
    userId = invited.data.user?.id ?? null;
  }

  const { data: staffRow } = await admin.from('admin_staff').select('id').ilike('email', email).maybeSingle();
  const staffPayload = {
    user_id: userId,
    email,
    role_id: roleId,
    status: userId && existing ? 'active' : 'invited',
    invited_by: actor.userId
  };
  const staffError = staffRow
    ? (await admin.from('admin_staff').update(staffPayload).eq('id', staffRow.id)).error
    : (await admin.from('admin_staff').insert(staffPayload)).error;
  if (staffError) return NextResponse.json({ error: 'staff_save_failed' }, { status: 500 });

  await writeAdminAudit(actor, 'staff.invite', 'staff', email, { super_admin: Boolean(parsed.data.super_admin) });
  await sendAgencyInviteEmail({ to: email, orgName: 'Tivela', kind: 'staff' });
  return NextResponse.json({ ok: true });
}

export async function PATCH(req: Request) {
  const actor = await requireAdminActor('staff.manage');
  if (!actor?.isSuperAdmin) return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }
  const parsed = PatchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });

  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });

  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (parsed.data.status) patch.status = parsed.data.status;
  if (parsed.data.role_id) patch.role_id = parsed.data.role_id;
  const { error } = await admin.from('admin_staff').update(patch).eq('id', parsed.data.id);
  if (error) return NextResponse.json({ error: 'update_failed' }, { status: 500 });

  await writeAdminAudit(actor, 'staff.update', 'staff', parsed.data.id, patch);
  return NextResponse.json({ ok: true });
}
