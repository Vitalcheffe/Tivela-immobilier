import { redirect } from 'next/navigation';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { loadCommandCenterSnapshot } from '@/app/api/admin/command-center';
import { AdminCommandCenter } from '@/components/admin/AdminCommandCenter';

export const dynamic = 'force-dynamic';

export default async function AdminHome() {
  if (!(await isAdminAuthenticated())) redirect('/admin/login');
  const snapshot = await loadCommandCenterSnapshot();
  return <AdminCommandCenter initial={snapshot} />;
}
