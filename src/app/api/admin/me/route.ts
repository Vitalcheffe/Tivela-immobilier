import { NextResponse } from 'next/server';
import { getAdminActor } from '@/lib/admin-actor';

export const runtime = 'nodejs';

export async function GET() {
  const actor = await getAdminActor();
  if (!actor) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  return NextResponse.json({
    ok: true,
    email: actor.email,
    role: actor.roleSlug,
    superAdmin: actor.isSuperAdmin,
    permissions: actor.permissions
  });
}
