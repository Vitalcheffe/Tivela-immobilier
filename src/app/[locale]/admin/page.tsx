import { redirect } from 'next/navigation';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { loadCommandCenterSnapshot } from '@/app/api/admin/command-center';
import { AdminCommandCenter } from '@/components/admin/AdminCommandCenter';

export const dynamic = 'force-dynamic';

export default async function LocaleAdminHome({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!(await isAdminAuthenticated())) {
    redirect(`/admin/login?next=/${locale}/admin`);
  }
  const snapshot = await loadCommandCenterSnapshot();
  return <AdminCommandCenter initial={snapshot} />;
}
