import type { TivelaRole } from './rbac';

export interface LeadScopeActor {
  userId: string;
  role: TivelaRole;
  agencyId: string | null;
}

export type LeadScope =
  | { kind: 'all' }
  | { kind: 'agency'; agencyId: string }
  | { kind: 'user'; userId: string }
  | { kind: 'none' };

/** Admin voit tout. Agence : leads assignés à l'agence. Agent : assignés à lui, ou à son agence. */
export function leadScopeForActor(actor: LeadScopeActor): LeadScope {
  if (actor.role === 'admin') return { kind: 'all' };
  if (actor.role === 'agency_owner' || actor.role === 'agency_member') {
    return actor.agencyId ? { kind: 'agency', agencyId: actor.agencyId } : { kind: 'none' };
  }
  if (actor.role === 'agent') {
    if (actor.agencyId) return { kind: 'agency', agencyId: actor.agencyId };
    return { kind: 'user', userId: actor.userId };
  }
  if (actor.role === 'seller' || actor.role === 'developer') {
    return { kind: 'user', userId: actor.userId };
  }
  return { kind: 'none' };
}

export function leadVisibleToScope(
  lead: { assigned_agency_id?: string | null; assigned_user_id?: string | null },
  scope: LeadScope
): boolean {
  if (scope.kind === 'all') return true;
  if (scope.kind === 'none') return false;
  if (scope.kind === 'agency') return lead.assigned_agency_id === scope.agencyId;
  return lead.assigned_user_id === scope.userId;
}
