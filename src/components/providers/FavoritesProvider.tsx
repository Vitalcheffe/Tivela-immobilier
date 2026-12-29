'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

interface FavoritesValue {
  ids: string[];
  compare: string[];
  toggleFavorite: (slug: string) => void;
  toggleCompare: (slug: string) => void;
  isFavorite: (slug: string) => boolean;
  isCompared: (slug: string) => boolean;
}

const FavoritesContext = createContext<FavoritesValue | null>(null);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const [compare, setCompare] = useState<string[]>([]);

  useEffect(() => {
    try {
      const fav = JSON.parse(window.localStorage.getItem('tivela-favorites') || '[]') as string[];
      const cmp = JSON.parse(window.localStorage.getItem('tivela-compare') || '[]') as string[];
      if (Array.isArray(fav)) setIds(fav);
      if (Array.isArray(cmp)) setCompare(cmp.slice(0, 3));
    } catch {
      /* ignore */
    }
  }, []);

  const toggleFavorite = useCallback((slug: string) => {
    setIds((prev) => {
      const next = prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug];
      window.localStorage.setItem('tivela-favorites', JSON.stringify(next));
      return next;
    });
  }, []);

  const toggleCompare = useCallback((slug: string) => {
    setCompare((prev) => {
      let next = prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug];
      if (next.length > 3) next = next.slice(next.length - 3);
      window.localStorage.setItem('tivela-compare', JSON.stringify(next));
      return next;
    });
  }, []);

  const value = useMemo<FavoritesValue>(
    () => ({
      ids,
      compare,
      toggleFavorite,
      toggleCompare,
      isFavorite: (slug) => ids.includes(slug),
      isCompared: (slug) => compare.includes(slug)
    }),
    [ids, compare, toggleFavorite, toggleCompare]
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites(): FavoritesValue {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites must be used within FavoritesProvider');
  return ctx;
}
