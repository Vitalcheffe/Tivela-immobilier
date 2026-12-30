import { requireAdminPage } from '@/lib/admin-auth';
import { loadCommandCenterSnapshot } from '@/app/api/admin/command-center';
import { AdminCommandCenter } from '@/components/admin/AdminCommandCenter';
import { AdminLiveOps } from '@/components/admin/AdminLiveOps';

export const dynamic = 'force-dynamic';

export default async function LocaleAdminHome({ params }: { params: Promise<{ locale: string }> }) {
  await params;
  await requireAdminPage('analytics.view');
  const snapshot = await loadCommandCenterSnapshot();
  return (
    <div className="space-y-6">
      <AdminLiveOps />
      <AdminCommandCenter initial={snapshot} />
    </div>
  );
}
