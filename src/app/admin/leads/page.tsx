import { redirect } from 'next/navigation';
import { getAdminLeads } from '@/lib/data';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { loadAdminAgencies } from '@/app/api/admin/command-center';
import { LeadsTable } from './LeadsTable';

export const dynamic = 'force-dynamic';

export default async function AdminLeadsPage() {
  if (!(await isAdminAuthenticated())) redirect('/admin/login');
  const [{ leads, sample }, agenciesPayload] = await Promise.all([getAdminLeads(), loadAdminAgencies()]);
  const sorted = [...leads].sort((a, b) => b.lead_score - a.lead_score);
  const agencies = agenciesPayload.agencies.map((agency) => ({ id: agency.id, name: agency.name }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Leads</h1>
        <p className="text-sm text-muted mt-1">
          {sorted.length} leads — triés par score.
          {sample ? ' Données d’exemple tant que Supabase n’est pas configuré.' : ''}
        </p>
      </div>
      <LeadsTable leads={sorted} agencies={agencies} csv="" />
    </div>
  );
}
