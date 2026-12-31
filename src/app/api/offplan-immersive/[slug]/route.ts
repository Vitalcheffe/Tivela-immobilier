import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/data';
import { loadPublicImmersive } from '@/features/offplan-immersive/store';

export const runtime = 'nodejs';

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ ok: false, error: 'store_unavailable' }, { status: 503 });
  const payload = await loadPublicImmersive(admin, slug);
  if (!payload) return NextResponse.json({ ok: false, error: 'not_found' }, { status: 404 });
  return NextResponse.json(payload);
}
