import { requireAdminPage } from '@/lib/admin-auth';
import { loadCommandCenterSnapshot } from '@/app/api/admin/command-center';
import { AdminCommandCenter } from '@/components/admin/AdminCommandCenter';

export const dynamic = 'force-dynamic';

export default async function LocaleAdminHome({ params }: { params: Promise<{ locale: string }> }) {
  await params;
  await requireAdminPage('analytics.view');
  const snapshot = await loadCommandCenterSnapshot();
  return <AdminCommandCenter initial={snapshot} />;
}
