import { requireAdminPage } from '@/lib/admin-auth';
import { SiteContentConsole } from '@/components/admin/content/SiteContentConsole';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Contenu — Tivela Admin', robots: { index: false, follow: false } };

export default async function AdminContentPage() {
  await requireAdminPage('content.manage');
  return <SiteContentConsole />;
}
