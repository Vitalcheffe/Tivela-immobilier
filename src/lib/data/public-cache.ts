import { unstable_cache } from 'next/cache';

/* ------------------------------------------------------------------ */
/* Cache des données publiques de marché.                              */
/* Ces tables bougent avec les crons (quotidiens) et l'admin, jamais à */
/* la requête : 15 min de fraîcheur suffisent et évitent un aller-retour */
/* Supabase sur chaque page publique.                                  */
/* ------------------------------------------------------------------ */

export const PUBLIC_MARKET_REVALIDATE_SECONDS = 15 * 60;

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- signature imposée par unstable_cache
export function cachePublicData<T extends (...args: any[]) => Promise<unknown>>(
  name: string,
  load: T
): T {
  return unstable_cache(load, [name], { revalidate: PUBLIC_MARKET_REVALIDATE_SECONDS }) as T;
}
