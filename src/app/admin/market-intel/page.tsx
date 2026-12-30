import { requireAdminPage } from '@/lib/admin-auth';
import { MarketIntelConsole } from '@/components/admin/MarketIntelConsole';

export const dynamic = 'force-dynamic';

export default async function AdminMarketIntelPage() {
  await requireAdminPage('analytics.view');
  return <MarketIntelConsole />;
}
