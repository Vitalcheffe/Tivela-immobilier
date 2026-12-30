import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/data';
import { requireAdminActor } from '@/lib/admin-auth';

export const runtime = 'nodejs';

export async function GET() {
  if (!(await requireAdminActor('listings.manage'))) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });
  const { data, error } = await admin.from('catalog_jobs').select('id, kind, status, owner_user_id, error, attempts, created_at, result').order('created_at', { ascending: false }).limit(50);
  if (error) return NextResponse.json({ ok: true, pending_migration: true, jobs: [] });
  return NextResponse.json({ ok: true, jobs: data ?? [] });
}
