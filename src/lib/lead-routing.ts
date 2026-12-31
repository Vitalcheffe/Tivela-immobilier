import type { SupabaseClient } from '@supabase/supabase-js';

export async function routeLeadToOwner(
  admin: SupabaseClient,
  leadId: string,
  interestProperty: string | null | undefined
): Promise<{ assignedAgencyId: string | null; assignedUserId: string | null }> {
  const empty = { assignedAgencyId: null, assignedUserId: null };
  if (!interestProperty) return empty;

  const property = await admin
    .from('properties')
    .select('owner_user_id, agency_id')
    .eq('slug', interestProperty)
    .maybeSingle();

  let assignedUserId = (property.data?.owner_user_id as string | null) ?? null;
  const assignedAgencyId = (property.data?.agency_id as string | null) ?? null;

  if (!assignedUserId && !assignedAgencyId) {
    const project = await admin
      .from('developer_projects')
      .select('developer_user_id')
      .eq('slug', interestProperty)
      .maybeSingle();
    assignedUserId = (project.data?.developer_user_id as string | null) ?? null;
  }

  if (!assignedUserId && !assignedAgencyId) return empty;

  // Agence sans porteur désigné : distribution immédiate à l'agent actif
  // le moins chargé (règle de charge, cf. lead-distribution).
  if (!assignedUserId && assignedAgencyId) {
    const { distributeLeadToAgent } = await import('./lead-distribution');
    const assignee = await distributeLeadToAgent(admin, assignedAgencyId, leadId);
    if (assignee) return { assignedAgencyId, assignedUserId: assignee };
  }

  const patch: Record<string, unknown> = {
    assigned_user_id: assignedUserId,
    assigned_agency_id: assignedAgencyId
  };
  const routed = await admin.from('leads').update({ ...patch, routed_at: new Date().toISOString() }).eq('id', leadId);
  if (routed.error) {
    await admin.from('leads').update(patch).eq('id', leadId);
  }
  return { assignedAgencyId, assignedUserId };
}
