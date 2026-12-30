import { requireAdminPage } from '@/lib/admin-auth';
import { loadCommandCenterSnapshot } from '@/app/api/admin/command-center';
import { AdminCommandCenter } from '@/components/admin/AdminCommandCenter';
import { AdminOverviewMetrics } from '@/components/admin/AdminOverviewMetrics';

export const dynamic = 'force-dynamic';

export default async function AdminHome() {
  await requireAdminPage('analytics.view');
  const snapshot = await loadCommandCenterSnapshot();
  return (
    <div className="space-y-6">
      <AdminOverviewMetrics />
      <AdminCommandCenter initial={snapshot} />
    </div>
  );
}
