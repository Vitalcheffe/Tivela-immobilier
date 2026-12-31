import { NextResponse } from 'next/server';
import { z } from 'zod';
import { subscribeToReport } from '@/features/market-report/store';
import { clientIp, rateLimitedDurable } from '@/lib/rate-limit';

export const runtime = 'nodejs';

const BodySchema = z.object({
  email: z.string().email().max(160),
  locale: z.enum(['fr', 'en', 'ar']).optional()
});

export async function POST(req: Request) {
  if (await rateLimitedDurable(`report-sub:${clientIp(req)}`, 8, 60 * 60 * 1000)) {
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
  const ok = await subscribeToReport(parsed.data.email, parsed.data.locale ?? 'fr');
  if (!ok) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });
  return NextResponse.json({ ok: true });
}
