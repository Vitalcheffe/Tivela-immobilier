'use client';

import { useCurrency } from '@/components/providers/CurrencyProvider';
import type { CurrencyCode } from '@/lib/types';

/** Prix toujours converti dans la devise active, chiffres tabulaires. */
export function Price({
  amount,
  from,
  compact,
  className = ''
}: {
  amount: number;
  from: CurrencyCode;
  compact?: boolean;
  className?: string;
}) {
  const { fmt } = useCurrency();
  return <span className={`tabular-nums ${className}`}>{fmt(amount, from, { compact })}</span>;
}
