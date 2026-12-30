import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/data';
import { jsonError, readJsonBody, resolveActor } from '@/lib/rbac-auth';
import { missingRelation } from '@/lib/supply-store';

export const runtime = 'nodejs';

const Schema = z.object({
  city: z.string().trim().max(40).optional().nullable(),
  category: z.enum(['villa', 'penthouse', 'terrain', 'off_plan']).optional().nullable(),
  max_price: z.number().positive().optional().nullable(),
  currency: z.enum(['MAD', 'AED']).optional().nullable()
});

export async function GET(req: Request) {
  const actor = await resolveActor(req);
  if (!actor) return jsonError('unauthorized', 401);
  if (actor.role !== 'buyer') return jsonError('forbidden', 403);
  const admin = getSupabaseAdmin();
  if (!admin) return jsonError('store_unavailable', 503);
  const { data, error } = await admin
    .from('saved_searches')
    .select('id, city, category, max_price, currency, active, created_at')
    .eq('user_id', actor.userId)
    .order('created_at', { ascending: false });
  if (error) {
    if (missingRelation(error.message)) return NextResponse.json({ ok: true, pending_migration: true, searches: [] });
    return jsonError('server_error', 500);
  }
  return NextResponse.json({ ok: true, searches: data ?? [] });
}

export async function POST(req: Request) {
  const actor = await resolveActor(req);
  if (!actor) return jsonError('unauthorized', 401);
  if (actor.role !== 'buyer') return jsonError('forbidden', 403);
  const parsedBody = await readJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;
  const parsed = Schema.safeParse(parsedBody.body);
  if (!parsed.success) return jsonError('invalid_body', 400);
  const admin = getSupabaseAdmin();
  if (!admin) return jsonError('store_unavailable', 503);
  const { data, error } = await admin
    .from('saved_searches')
    .insert({
      user_id: actor.userId,
      email: actor.email,
      city: parsed.data.city || null,
      category: parsed.data.category || null,
      max_price: parsed.data.max_price ?? null,
      currency: parsed.data.currency || null,
      active: true
    })
    .select('id')
    .single();
  if (error) {
    if (missingRelation(error.message)) return jsonError('migration_required', 503);
    return jsonError('server_error', 500);
  }
  return NextResponse.json({ ok: true, id: data.id });
}
