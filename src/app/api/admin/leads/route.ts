import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/data';
import { requireAdminActor } from '@/lib/admin-auth';
import { writeAdminAudit } from '@/lib/admin-audit';
import { loadAdminLeads } from '../command-center';
import { sendLeadAlert } from '@/lib/notify';

export const runtime = 'nodejs';

const BodySchema = z
  .object({
    id: z.string().min(1).max(80),
    status: z.enum(['new', 'contacted', 'qualified', 'visit', 'offer', 'won', 'lost', 'closed']).optional(),
    assigned_agency_id: z.string().uuid().nullable().optional(),
    assigned_user_id: z.string().trim().min(1).max(80).nullable().optional()
  })
  .refine(
    (value) => value.status !== undefined || value.assigned_agency_id !== undefined || value.assigned_user_id !== undefined,
    { message: 'empty_patch' }
  );

function unauthorized() {
  return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
}

export async function GET() {
  if (!(await requireAdminActor('leads.manage'))) return unauthorized();
  const payload = await loadAdminLeads();
  return NextResponse.json(payload);
}

export async function PATCH(req: Request) {
  const actor = await requireAdminActor('leads.manage');
  if (!actor) return unauthorized();

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const parsed = BodySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });

  const admin = getSupabaseAdmin();
  if (!admin) {
    // Aucun repli démo : sans base, le statut d'un lead réel ne peut pas être persisté.
    return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });
  }

  const patch: { status?: string; assigned_agency_id?: string | null; assigned_user_id?: string | null } = {};
  if (parsed.data.status !== undefined) patch.status = parsed.data.status;
  if (parsed.data.assigned_agency_id !== undefined) patch.assigned_agency_id = parsed.data.assigned_agency_id;
  if (parsed.data.assigned_user_id !== undefined) patch.assigned_user_id = parsed.data.assigned_user_id;

  const { error } = await admin.from('leads').update(patch).eq('id', parsed.data.id);
  if (error) {
    const constraint = /check|constraint|status/i.test(error.message);
    if (constraint && parsed.data.status === 'contacted') {
      return NextResponse.json(
        {
          error: 'status_constraint',
          message: 'Database status check does not yet allow contacted. Apply the leads status migration or use qualified.'
        },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: 'update_failed' }, { status: 500 });
  }

  await writeAdminAudit(actor, 'leads.update', 'lead', parsed.data.id, patch);

  if (parsed.data.assigned_agency_id || parsed.data.assigned_user_id) {
    const { data: lead } = await admin
      .from('leads')
      .select('name, phone, email, lead_score, source, interest, notes, assigned_agency_id, assigned_user_id')
      .eq('id', parsed.data.id)
      .maybeSingle();
    if (lead) {
      await sendLeadAlert({
        name: lead.name,
        phone: lead.phone,
        email: lead.email,
        score: Number(lead.lead_score ?? 0),
        source: String(lead.source ?? 'admin'),
        interest: lead.interest,
        summary: lead.notes,
        assignedAgencyId: lead.assigned_agency_id,
        assignedUserId: lead.assigned_user_id
      });
    }
  }

  return NextResponse.json({ ok: true, persisted: true });
}
