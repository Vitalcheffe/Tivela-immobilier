import { getLeads } from '@/lib/data';
import { LeadsTable } from './LeadsTable';

export const dynamic = 'force-dynamic';

export default async function AdminLeadsPage() {
  const leads = await getLeads();
  const sorted = [...leads].sort((a, b) => b.lead_score - a.lead_score);

  const csvHeader = 'id,created_at,name,phone,email,budget,currency,profile,source,lead_score,status,interest';
  const csvRows = sorted.map((l) =>
    [l.id, l.created_at, l.name ?? '', l.phone ?? '', l.email ?? '', l.budget ?? '', l.currency ?? '', l.profile ?? '', l.source, l.lead_score, l.status, (l.interest ?? '').replace(/[,;\n]/g, ' ')]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(',')
  );
  const csv = [csvHeader, ...csvRows].join('\n');

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl">Leads</h1>
          <p className="text-[12.5px] text-slate mt-1">{sorted.length} leads — triés par score de qualification.</p>
        </div>
      </div>

      <LeadsTable leads={sorted} csv={csv} />
    </div>
  );
}
