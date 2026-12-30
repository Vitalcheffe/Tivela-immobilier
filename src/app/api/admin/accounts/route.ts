import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/data';
import { requireAdminActor } from '@/lib/admin-auth';
import { writeAdminAudit } from '@/lib/admin-audit';
import { isTivelaRole } from '@/lib/rbac';

export const runtime = 'nodejs';

const PatchSchema = z.object({
  user_id: z.string().min(1).max(80),
  status: z.enum(['active', 'suspended']).optional(),
  account_tier: z.enum(['basic', 'premium']).optional(),
  role: z.string().optional(),
  managed: z.boolean().optional(),
  suspended_reason: z.string().max(240).optional().nullable()
});

export async function GET(req: Request) {
  if (!(await requireAdminActor('users.manage'))) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });

  const q = new URL(req.url).searchParams.get('q')?.trim().toLowerCase() ?? '';
  const { data, error } = await admin
    .from('user_profiles')
    .select('user_id, role, display_name, email, agency_id, status, account_tier, managed, suspended_at, created_at')
    .order('created_at', { ascending: false })
    .limit(300);
  if (error) return NextResponse.json({ error: 'server_error' }, { status: 500 });

  const accounts = (data ?? []).filter((row) => {
    if (!q) return true;
    return `${row.email ?? ''} ${row.display_name ?? ''} ${row.role ?? ''}`.toLowerCase().includes(q);
  });
  return NextResponse.json({ ok: true, accounts });
}

export async function PATCH(req: Request) {
  const actor = await requireAdminActor('users.manage');
  if (!actor) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }
  const parsed = PatchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  if (parsed.data.role && (!isTivelaRole(parsed.data.role) || parsed.data.role === 'admin')) {
    return NextResponse.json({ error: 'invalid_role' }, { status: 400 });
  }

  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });

  const patch: Record<string, unknown> = {};
  if (parsed.data.status) {
    patch.status = parsed.data.status;
    patch.suspended_at = parsed.data.status === 'suspended' ? new Date().toISOString() : null;
    patch.suspended_reason = parsed.data.status === 'suspended' ? parsed.data.suspended_reason ?? null : null;
  }
  if (parsed.data.account_tier) patch.account_tier = parsed.data.account_tier;
  if (parsed.data.role) patch.role = parsed.data.role;
  if (parsed.data.managed !== undefined) patch.managed = parsed.data.managed;

  const { error } = await admin.from('user_profiles').update(patch).eq('user_id', parsed.data.user_id);
  if (error) return NextResponse.json({ error: 'update_failed' }, { status: 500 });

  if (parsed.data.account_tier || parsed.data.status) {
    const { data: profile } = await admin.from('user_profiles').select('agency_id').eq('user_id', parsed.data.user_id).maybeSingle();
    if (profile?.agency_id) {
      await admin
        .from('agencies')
        .update({
          ...(parsed.data.account_tier ? { account_tier: parsed.data.account_tier } : {}),
          ...(parsed.data.status ? { suspended: parsed.data.status === 'suspended' } : {})
        })
        .eq('id', profile.agency_id);
    }
  }

  await writeAdminAudit(actor, 'users.update', 'user', parsed.data.user_id, patch);
  return NextResponse.json({ ok: true });
}
