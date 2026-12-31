import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/data';
import { expireProgrammeOptions } from '@/features/offplan-immersive/store';

export const runtime = 'nodejs';

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get('authorization');
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });
  const expired = await expireProgrammeOptions(admin);
  return NextResponse.json({ ok: true, expired });
}
