/* ------------------------------------------------------------------ */
/* Destinations du guide conversationnel.                              */
/* L'IA peut emmener l'utilisateur sur la bonne page, pré-remplie.      */
/* Liste blanche stricte : aucune URL arbitraire, aucun paramètre libre. */
/* ------------------------------------------------------------------ */

export const GUIDE_DESTINATIONS = {
  collection: { path: '/collection', params: ['q', 'city', 'hood', 'hub', 'type', 'beds', 'max', 'currency', 'yield', 'intent'] },
  programmes: { path: '/programmes', params: ['city', 'q'] },
  carte: { path: '/carte', params: ['metric', 'city'] },
  estimation: { path: '/estimation', params: [] },
  simulateur: { path: '/simulateur', params: [] },
  investir: { path: '/investir', params: [] },
  'golden-visa': { path: '/golden-visa', params: [] },
  match: { path: '/match', params: [] },
  marche: { path: '/marche', params: ['city'] },
  'vendre-express': { path: '/vendre-express', params: [] }
} as const;

export type GuideDestination = keyof typeof GUIDE_DESTINATIONS;

export interface GuideLink {
  destination: GuideDestination;
  path: string;
  query: Record<string, string>;
}

const MAX_PARAM_LENGTH = 60;

/**
 * Construit un lien de guide sûr : destination dans la liste blanche,
 * paramètres filtrés, valeurs nettoyées (string courte sans caractères de contrôle).
 * Renvoie null si la destination est inconnue.
 */
export function buildGuideLink(destination: string, params?: Record<string, unknown>): GuideLink | null {
  const entry = (GUIDE_DESTINATIONS as Record<string, { path: string; params: readonly string[] }>)[destination];
  if (!entry) return null;

  const query: Record<string, string> = {};
  if (params) {
    for (const key of entry.params) {
      const raw = params[key];
      if (raw == null || raw === '') continue;
      const value = String(raw).replace(/[\u0000-\u001f\u007f]/g, '').slice(0, MAX_PARAM_LENGTH).trim();
      if (value) query[key] = value;
    }
  }
  return { destination: destination as GuideDestination, path: entry.path, query };
}

/** Construit l'URL relative complète (ex. /collection?city=casablanca&max=2000000). */
export function guideHref(link: GuideLink): string {
  const search = new URLSearchParams(link.query).toString();
  return search ? `${link.path}?${search}` : link.path;
}
