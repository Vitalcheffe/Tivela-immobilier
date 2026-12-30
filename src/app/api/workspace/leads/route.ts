import { NextResponse } from 'next/server';
import { jsonError, resolveActor } from '@/lib/rbac-auth';
import { getSupabaseAdmin } from '@/lib/data';
import { isLiveStore } from '@/lib/rbac-store';
import { leadScopeForActor } from '@/lib/lead-scope';

export const runtime = 'nodejs';

/**
 * Leads visibles par les rôles commerciaux.
 * Admin : tous. Agence : assigned_agency_id. Agent indépendant : assigned_user_id.
 * Les leads non assignés restent dans la console admin.
 * Contacts masqués : aucun numéro ni e-mail complet ne sort de cette route.
 */
export async function GET(req: Request) {
  try {
    const actor = await resolveActor(req);
    if (!actor) return jsonError('unauthorized', 401);

    const scope = leadScopeForActor(actor);
    if (scope.kind === 'none') return jsonError('forbidden', 403);

    if (!isLiveStore()) {
      return NextResponse.json({ ok: true, mode: actor.mode, leads: [] });
    }

    const admin = getSupabaseAdmin();
    if (!admin) return NextResponse.json({ ok: true, mode: actor.mode, leads: [] });

    let query = admin
      .from('leads')
      .select(
        'id, created_at, name, phone, email, budget, currency, profile, interest, interest_property, source, language, lead_score, status, assigned_agency_id, assigned_user_id'
      )
      .order('created_at', { ascending: false })
      .limit(200);

    if (scope.kind === 'agency') query = query.eq('assigned_agency_id', scope.agencyId);
    if (scope.kind === 'user') query = query.eq('assigned_user_id', scope.userId);

    const { data, error } = await query;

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

function maskPhone(phone: string | null): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 3) return null;
  return `••• ••• •${digits.slice(-2)}`;
}

function maskEmail(email: string | null): string | null {
  if (!email || !email.includes('@')) return null;
  const [local, domain] = email.split('@');
  if (!local || !domain) return null;
  return `${local[0]}•••@${domain}`;
}
