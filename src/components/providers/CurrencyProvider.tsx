'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { useLocale } from 'next-intl';
import type { CurrencyCode, RateTable } from '@/lib/types';
import { convert, formatPrice } from '@/lib/currency';
import { FALLBACK_RATES } from '@/lib/constants';

interface CurrencyContextValue {
  code: CurrencyCode;
  setCode: (c: CurrencyCode) => void;
  rates: RateTable;
  live: boolean;
  updatedAt: string | null;
  fmt: (amount: number, from: CurrencyCode, opts?: { compact?: boolean }) => string;
  convertTo: (amount: number, from: CurrencyCode) => number;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const locale = useLocale();
  const [code, setCodeState] = useState<CurrencyCode>('MAD');
  const [rates, setRates] = useState<RateTable>(FALLBACK_RATES);
  const [live, setLive] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);

  useEffect(() => {
    const saved = window.localStorage.getItem('tivela-currency') as CurrencyCode | null;
    if (saved && ['MAD', 'AED', 'EUR', 'USD'].includes(saved)) setCodeState(saved);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const loadRates = () => {
      fetch('/api/rates')
        .then((r) => r.ok ? r.json() : null)
        .then((data) => {
          if (!cancelled && data?.rates && typeof data.rates.MAD === 'number') {
            setRates(data.rates);
            setLive(Boolean(data.live));
            setUpdatedAt(typeof data.updated_at === 'string' ? data.updated_at : null);
          }
        })
        .catch(() => {});
    };
    loadRates();
    return () => {
      cancelled = true;
    };
  }, []);

  const setCode = useCallback((c: CurrencyCode) => {
    setCodeState(c);
    window.localStorage.setItem('tivela-currency', c);
  }, []);

  const value = useMemo<CurrencyContextValue>(
    () => ({
      code,
      setCode,
      rates,
      live,
      updatedAt,
      fmt: (amount, from, opts) => formatPrice(amount, from, code, locale, rates, opts),
      convertTo: (amount, from) => convert(amount, from, code, rates)
    }),
    [code, setCode, rates, live, updatedAt, locale]
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency(): CurrencyContextValue {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error('useCurrency must be used within CurrencyProvider');
  return ctx;
}
