import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createServerSupabase } from '@/lib/supabase/server';
import { getAdminActor } from '@/lib/admin-actor';
import { writeAdminAudit } from '@/lib/admin-audit';
import { clientIp, rateLimitedDurable } from '@/lib/rate-limit';

export const runtime = 'nodejs';

const BodySchema = z.object({
  email: z.string().trim().email().max(160),
  password: z.string().min(1).max(200)
});

export async function POST(req: Request) {
  if (await rateLimitedDurable(`admin-login:${clientIp(req)}`, 5, 15 * 60 * 1000)) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const parsed = BodySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });

  const supabase = await createServerSupabase();
  if (!supabase) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });

  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password
  });
  if (error) return NextResponse.json({ error: 'invalid_credentials' }, { status: 401 });

  const actor = await getAdminActor();
  if (!actor) {
    await supabase.auth.signOut();
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  await writeAdminAudit(actor, 'admin.login');
  return NextResponse.json({ ok: true, role: actor.roleSlug });
}
