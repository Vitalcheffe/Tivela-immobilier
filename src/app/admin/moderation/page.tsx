import { requireAdminPage } from '@/lib/admin-auth';
import { ModerationQueue } from '@/components/admin/ModerationQueue';

export const dynamic = 'force-dynamic';

export default async function AdminModerationPage() {
  await requireAdminPage('listings.manage');
  return <ModerationQueue />;
}
