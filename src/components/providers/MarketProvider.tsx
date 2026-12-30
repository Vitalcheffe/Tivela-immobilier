'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { readPrefs, writePrefs } from '@/components/layout/prefs';

export type MarketHub = 'MA' | 'AE' | 'compare';

interface MarketContextValue {
  market: MarketHub;
  setMarket: (next: MarketHub) => void;
}

const MarketContext = createContext<MarketContextValue>({
  market: 'MA',
  setMarket: () => undefined
});

const STORAGE_KEY = 'tivela.market';

function isHub(value: string | null): value is MarketHub {
  return value === 'MA' || value === 'AE' || value === 'compare';
}

export function MarketProvider({ children }: { children: React.ReactNode }) {
  const [market, setMarketState] = useState<MarketHub>('MA');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get('hub');
    if (isHub(fromUrl)) {
      setMarketState(fromUrl);
      return;
    }
    const prefs = readPrefs();
    if (isHub(prefs.hub)) {
      setMarketState(prefs.hub);
      return;
    }
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (isHub(stored)) setMarketState(stored);
  }, []);

  useEffect(() => {
    const sync = () => {
      const prefs = readPrefs();
      if (isHub(prefs.hub)) setMarketState(prefs.hub);
    };
    window.addEventListener('tivela:prefs', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('tivela:prefs', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const setMarket = useCallback((next: MarketHub) => {
    setMarketState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
    writePrefs({ hub: next });
    window.dispatchEvent(new CustomEvent('tivela:market', { detail: next }));
  }, []);

  const value = useMemo(() => ({ market, setMarket }), [market, setMarket]);
  return <MarketContext.Provider value={value}>{children}</MarketContext.Provider>;
}

export function useMarket() {
  return useContext(MarketContext);
}
