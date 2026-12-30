import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  ADMIN_COOKIE,
  adminCookieOptions,
  adminSecretsConfigured,
  createAdminSessionToken,
  timingSafePasswordEqual
} from '@/lib/admin-session';
import { clientIp, rateLimited } from '@/lib/rate-limit';

export const runtime = 'nodejs';

const BodySchema = z.object({
  password: z.string().min(1).max(200)
});

export async function POST(req: Request) {
  if (rateLimited(`admin-login:${clientIp(req)}`, 5, 15 * 60 * 1000)) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
  }

  if (!adminSecretsConfigured()) {
    return NextResponse.json({ error: 'admin_not_configured' }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const parsed = BodySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });

  const expected = process.env.ADMIN_PASSWORD as string;
  if (!timingSafePasswordEqual(parsed.data.password, expected)) {
    return NextResponse.json({ error: 'invalid_credentials' }, { status: 401 });
  }

  const token = await createAdminSessionToken();
  if (!token) return NextResponse.json({ error: 'admin_not_configured' }, { status: 503 });

  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, token, adminCookieOptions());
  return res;
}
