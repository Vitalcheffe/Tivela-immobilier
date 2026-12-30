import { NextResponse } from 'next/server';
import { jsonError, resolveActor } from '@/lib/rbac-auth';
import { maskPhone, maskEmail } from '@/lib/rbac';
import { getSupabaseAdmin } from '@/lib/data';
import { isLiveStore } from '@/lib/rbac-store';

export const runtime = 'nodejs';

/**
 * Leads réels d'un promoteur — zéro donnée fabriquée.
 * - Bearer obligatoire ; rôle developer (ou admin).
 * - Sources limitées à brochure / simulateur.
 * - interest_property doit correspondre au slug d'un programme réel.
 * - Contacts masqués. Base vide → liste vide, jamais de repli démo.
 */
const ALLOWED_SOURCES = ['brochure', 'simulator'] as const;

export async function GET(req: Request) {
  try {
    const actor = await resolveActor(req);
    if (!actor) return jsonError('unauthorized', 401);

    const allowed = actor.role === 'admin' || actor.role === 'developer';
    if (!allowed) return jsonError('forbidden', 403);

    if (!isLiveStore()) {
      return NextResponse.json({ ok: true, mode: actor.mode, leads: [] });
    }

    const admin = getSupabaseAdmin();
    if (!admin) return NextResponse.json({ ok: true, mode: actor.mode, leads: [] });

    let slugsQuery = admin.from('developer_projects').select('slug').eq('is_demo', false);
    if (actor.role !== 'admin') slugsQuery = slugsQuery.eq('developer_user_id', actor.userId);
    const { data: projects, error: projectsError } = await slugsQuery;
    if (projectsError) return jsonError('server_error', 500);

    const slugs = (projects ?? [])
      .map((row) => String((row as { slug?: unknown }).slug ?? ''))
      .filter(Boolean);
    if (slugs.length === 0) {
      return NextResponse.json({ ok: true, mode: actor.mode, leads: [] });
    }

    const { data, error } = await admin
      .from('leads')
      .select(
        'id, created_at, name, phone, email, budget, currency, profile, interest, interest_property, source, language, lead_score, status'
      )
      .in('source', ALLOWED_SOURCES as unknown as string[])
      .in('interest_property', slugs)
      .order('created_at', { ascending: false })
      .limit(200);

    if (error) return jsonError('server_error', 500);

    const leads = (data ?? []).map((row: Record<string, unknown>) => ({
      id: String(row.id ?? ''),
      created_at: String(row.created_at ?? ''),
      name: (row.name as string | null) ?? null,
      phone_masked: maskPhone((row.phone as string | null) ?? null),
      email_masked: maskEmail((row.email as string | null) ?? null),
      budget: row.budget === null || row.budget === undefined ? null : Number(row.budget),
      currency: (row.currency as string | null) ?? null,
      profile: (row.profile as string | null) ?? null,
      interest: (row.interest as string | null) ?? null,
      interest_property: (row.interest_property as string | null) ?? null,
      source: String(row.source ?? ''),
      language: String(row.language ?? 'fr'),
      lead_score: Number(row.lead_score ?? 0),
      status: String(row.status ?? 'new')
    }));

    return NextResponse.json({ ok: true, mode: actor.mode, leads });
  } catch {
    return jsonError('server_error', 500);
  }
}
