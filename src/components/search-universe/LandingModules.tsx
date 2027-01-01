'use client';

import dynamic from 'next/dynamic';
import type { ZoneMedian } from '@/lib/data';
import type { ArgumentLocale } from '@/components/arguments/copy';

const BudgetAcrossMarkets = dynamic(() => import('@/components/arguments/BudgetAcrossMarkets').then((mod) => mod.BudgetAcrossMarkets));
const TrueCostReceipt = dynamic(() => import('@/components/arguments/TrueCostReceipt').then((mod) => mod.TrueCostReceipt));
const EvidencePanel = dynamic(() => import('@/components/arguments/EvidencePanel').then((mod) => mod.EvidencePanel));

export function LandingModules({
  locale,
  zones,
  initialSlug,
  country
}: {
  locale: ArgumentLocale;
  zones: ZoneMedian[];
  initialSlug?: string;
  country: 'MA' | 'AE' | 'BOTH';
}) {
  return (
    <div className="mt-10 space-y-8">
      {zones.length ? <EvidencePanel locale={locale} zones={zones} initialSlug={initialSlug} compact /> : null}
      {zones.length ? <BudgetAcrossMarkets locale={locale} zones={zones} compact /> : null}
      <TrueCostReceipt
        locale={locale}
        compact
        initialMa={country === 'AE' ? 2_500_000 : 1_800_000}
        initialAe={country === 'MA' ? 1_800_000 : 1_200_000}
      />
    </div>
  );
}
