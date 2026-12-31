import type { ZoneMedian } from '@/lib/data';
import type { ArgumentLocale } from './copy';
import { BudgetAcrossMarkets } from './BudgetAcrossMarkets';
import { TrueCostReceipt } from './TrueCostReceipt';
import { EvidencePanel } from './EvidencePanel';
import { RemotePurchaseJourney } from './RemotePurchaseJourney';
import { MatchExplainer } from './MatchExplainer';

export function HomeArguments({ locale, zones }: { locale: ArgumentLocale; zones: ZoneMedian[] }) {
  return (
    <div className="bg-canvas">
      <BudgetAcrossMarkets locale={locale} zones={zones} />
      <TrueCostReceipt locale={locale} />
      <EvidencePanel locale={locale} zones={zones} />
      <RemotePurchaseJourney locale={locale} />
      <MatchExplainer locale={locale} zones={zones} />
    </div>
  );
}
