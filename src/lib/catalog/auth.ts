import { canManageSupply } from '@/lib/listing-workflow';
import type { RbacActor } from '@/lib/rbac-auth';

export function canIngestCatalog(role: string): boolean {
  return role === 'developer' || canManageSupply(role);
}

export function actorCanAccessJob(actor: RbacActor, job: { owner_user_id?: string | null; agency_id?: string | null }): boolean {
  if (job.owner_user_id && job.owner_user_id === actor.userId) return true;
  if (job.agency_id && actor.agencyId && job.agency_id === actor.agencyId) return true;
  return false;
}
