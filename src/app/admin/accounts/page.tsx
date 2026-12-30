import { requireAdminPage } from '@/lib/admin-auth';
import { AccountsConsole } from './AccountsConsole';

export const dynamic = 'force-dynamic';

export default async function AdminAccountsPage() {
  await requireAdminPage('users.manage');
  return <AccountsConsole />;
}
