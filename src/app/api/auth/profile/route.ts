import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/data';
import { ensureUserProfile } from '@/lib/user-profile';
import { clientIp, rateLimitedDurable } from '@/lib/rate-limit';

export const runtime = 'nodejs';

function bearer(req: Request): string | null {
  const auth = req.headers.get('authorization');
  if (!auth?.toLowerCase().startsWith('bearer ')) return null;
  const token = auth.slice(7).trim();
  return token || null;
}

async function profileFromRequest(req: Request) {
  const token = bearer(req);
  if (!token) return { error: NextResponse.json({ error: 'unauthorized' }, { status: 401 }) };
  const admin = getSupabaseAdmin();
  if (!admin) return { error: NextResponse.json({ error: 'store_unavailable' }, { status: 503 }) };
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data.user) return { error: NextResponse.json({ error: 'unauthorized' }, { status: 401 }) };
  const profile = await ensureUserProfile(admin, data.user);
  return { profile };
}

export async function GET(req: Request) {
  if (await rateLimitedDurable(`auth-profile:${clientIp(req)}`, 30, 10 * 60 * 1000)) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
  }
  const result = await profileFromRequest(req);
  if ('error' in result && result.error) return result.error;
  return NextResponse.json({ ok: true, profile: result.profile });
}

export async function POST(req: Request) {
  return GET(req);
}
