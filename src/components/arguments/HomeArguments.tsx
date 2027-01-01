import dynamic from 'next/dynamic';
import type { ZoneMedian } from '@/lib/data';
import type { ArgumentLocale } from './copy';

const BudgetAcrossMarkets = dynamic(() => import('./BudgetAcrossMarkets').then((mod) => mod.BudgetAcrossMarkets));
const TrueCostReceipt = dynamic(() => import('./TrueCostReceipt').then((mod) => mod.TrueCostReceipt));
const EvidencePanel = dynamic(() => import('./EvidencePanel').then((mod) => mod.EvidencePanel));
const RemotePurchaseJourney = dynamic(() => import('./RemotePurchaseJourney').then((mod) => mod.RemotePurchaseJourney));
const MatchExplainer = dynamic(() => import('./MatchExplainer').then((mod) => mod.MatchExplainer));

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
