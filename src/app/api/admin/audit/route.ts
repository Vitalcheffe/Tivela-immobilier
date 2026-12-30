import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/data';
import { requireAdminActor } from '@/lib/admin-auth';

export const runtime = 'nodejs';

export async function GET() {
  if (!(await requireAdminActor('audit.view'))) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });
  const { data, error } = await admin
    .from('admin_audit_log')
    .select('id, created_at, actor_email, action, target_type, target_id, metadata')
    .order('created_at', { ascending: false })
    .limit(200);
  if (error) return NextResponse.json({ error: 'server_error' }, { status: 500 });
  return NextResponse.json({ ok: true, events: data ?? [] });
}
