'use client';

import { useCurrency } from '@/components/providers/CurrencyProvider';
import type { CurrencyCode } from '@/lib/types';

export function ConvertedUnitPrice({
  amount,
  from,
  suffix
}: {
  amount: number;
  from: CurrencyCode;
  suffix: string;
}) {
  const { fmt } = useCurrency();
  return (
    <span className="tabular-nums">
      {fmt(amount, from, { compact: false })}
      {suffix}
    </span>
  );
}
