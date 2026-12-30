import { requireAdminPage } from '@/lib/admin-auth';
import { AdminCatalogConsole } from '@/components/admin/AdminCatalogConsole';

export const dynamic = 'force-dynamic';

export default async function AdminCatalogPage() {
  await requireAdminPage('listings.manage');
  return <AdminCatalogConsole />;
}
