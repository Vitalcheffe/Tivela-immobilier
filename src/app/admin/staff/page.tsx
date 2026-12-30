import { requireAdminPage } from '@/lib/admin-auth';
import { StaffConsole } from './StaffConsole';

export const dynamic = 'force-dynamic';

export default async function AdminStaffPage() {
  await requireAdminPage('staff.manage');
  return <StaffConsole />;
}
