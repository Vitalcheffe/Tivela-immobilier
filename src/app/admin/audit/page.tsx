import { requireAdminPage } from '@/lib/admin-auth';
import { getSupabaseAdmin } from '@/lib/data';

export const dynamic = 'force-dynamic';

export default async function AdminAuditPage() {
  await requireAdminPage('audit.view');
  const admin = getSupabaseAdmin();
  const { data } = admin
    ? await admin
        .from('admin_audit_log')
        .select('id, created_at, actor_email, action, target_type, target_id')
        .order('created_at', { ascending: false })
        .limit(200)
    : { data: [] };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Journal d’audit</h1>
        <p className="text-sm text-muted mt-1">Actions admin enregistrées côté serveur.</p>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wide text-muted border-b border-line">
              <th className="px-4 py-3">Quand</th>
              <th className="px-4 py-3">Qui</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Cible</th>
            </tr>
          </thead>
          <tbody>
            {(data ?? []).map((row) => (
              <tr key={row.id as string} className="border-b border-line last:border-0">
                <td className="px-4 py-3">{String(row.created_at ?? '')}</td>
                <td className="px-4 py-3">{String(row.actor_email ?? '—')}</td>
                <td className="px-4 py-3">{String(row.action ?? '')}</td>
                <td className="px-4 py-3">{[row.target_type, row.target_id].filter(Boolean).join(' · ') || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
