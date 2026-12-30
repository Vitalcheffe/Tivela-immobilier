import { redirect } from 'next/navigation';
import { getAdminLeads } from '@/lib/data';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { LeadsTable } from './LeadsTable';

export const dynamic = 'force-dynamic';

export default async function AdminLeadsPage() {
  if (!(await isAdminAuthenticated())) redirect('/admin/login');
  const { leads, sample } = await getAdminLeads();
  const sorted = [...leads].sort((a, b) => b.lead_score - a.lead_score);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Leads</h1>
        <p className="text-sm text-muted mt-1">
          {sorted.length} leads réels — triés par score.
          {sample ? ' Service role absent : liste vide, aucune donnée d’exemple.' : ''}
        </p>
      </div>
      <LeadsTable leads={sorted} csv="" />
    </div>
  );
}
