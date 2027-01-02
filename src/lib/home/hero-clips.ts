/* ------------------------------------------------------------------ */
/* Bibliothèque des films de l'accueil.                                */
/* Chaque clip existe en portrait (téléphone) et en paysage (écran) :  */
/* deux encodages légers H.264, une affiche AVIF/WebP par format.      */
/* Le clip actif est choisi depuis /admin/content (site_settings) ;    */
/* ces entrées sont les valeurs d'usine, toujours disponibles.          */
/* Aucune image générée : des prises de vue réelles, licence vérifiée. */
/* ------------------------------------------------------------------ */

export type HeroClipOrientation = 'portrait' | 'landscape';

export interface HeroClipCredit {
  source: string;
  /** Page de la vidéo sur la banque d'images (preuve de licence). */
  url: string;
  license: string;
}

export interface HeroClip {
  id: string;
  /** Repère lisible par l'admin : ville et sujet. */
  label: { fr: string; en: string; ar: string };
  /** Texte alternatif descriptif (accessibilité). */
  alt: { fr: string; en: string; ar: string };
  /** Chemins relatifs au dossier public. */
  files: Record<HeroClipOrientation, { video: string; poster: string; posterWebp: string }>;
  credit: HeroClipCredit;
}

const PEXELS_LICENSE = 'Pexels License — free to use, attribution not required';

export const HERO_CLIPS: readonly HeroClip[] = [
  {
    id: 'hassan2',
    label: { fr: 'Casablanca — mosquée Hassan II au bord de la mer', en: 'Casablanca — Hassan II Mosque by the sea', ar: 'الدار البيضاء — مسجد الحسن الثاني على البحر' },
    alt: { fr: 'Vue aérienne de la mosquée Hassan II à Casablanca, en bord de mer', en: 'Aerial view of the Hassan II Mosque in Casablanca, by the sea', ar: 'منظر جوي لمسجد الحسن الثاني في الدار البيضاء على شاطئ البحر' },
    files: {
      portrait: { video: '/media/hero/hassan2/portrait.mp4', poster: '/media/hero/hassan2/portrait.avif', posterWebp: '/media/hero/hassan2/portrait.webp' },
      landscape: { video: '/media/hero/hassan2/landscape.mp4', poster: '/media/hero/hassan2/landscape.avif', posterWebp: '/media/hero/hassan2/landscape.webp' }
    },
    credit: { source: 'Pexels', url: 'https://www.pexels.com/video/hassan-ii-mosque-by-the-sea-in-casablanca-39561180', license: PEXELS_LICENSE }
  },
  {
    id: 'burj',
    label: { fr: 'Dubaï — Downtown et Burj Khalifa', en: 'Dubai — Downtown and Burj Khalifa', ar: 'دبي — وسط المدينة وبرج خليفة' },
    alt: { fr: 'Vue aérienne de Downtown Dubaï et du Burj Khalifa', en: 'Aerial view of Downtown Dubai and the Burj Khalifa', ar: 'منظر جوي لوسط مدينة دبي وبرج خليفة' },
    files: {
      portrait: { video: '/media/hero/burj/portrait.mp4', poster: '/media/hero/burj/portrait.avif', posterWebp: '/media/hero/burj/portrait.webp' },
      landscape: { video: '/media/hero/burj/landscape.mp4', poster: '/media/hero/burj/landscape.avif', posterWebp: '/media/hero/burj/landscape.webp' }
    },
    credit: { source: 'Pexels', url: 'https://www.pexels.com/video/aerial-view-of-dubai-s-burj-khalifa-skyline-31257754', license: PEXELS_LICENSE }
  },
  {
    id: 'marina',
    label: { fr: 'Dubaï — Dubai Marina au coucher du soleil', en: 'Dubai — Dubai Marina at sunset', ar: 'دبي — مرسى دبي عند الغروب' },
    alt: { fr: 'Vue aérienne de Dubai Marina au coucher du soleil', en: 'Aerial view of Dubai Marina at sunset', ar: 'منظر جوي لمرسى دبي عند الغروب' },
    files: {
      portrait: { video: '/media/hero/marina/portrait.mp4', poster: '/media/hero/marina/portrait.avif', posterWebp: '/media/hero/marina/portrait.webp' },
      landscape: { video: '/media/hero/marina/landscape.mp4', poster: '/media/hero/marina/landscape.avif', posterWebp: '/media/hero/marina/landscape.webp' }
    },
    credit: { source: 'Pexels', url: 'https://www.pexels.com/video/stunning-aerial-view-of-dubai-marina-at-sunset-35358727', license: PEXELS_LICENSE }
  },
  {
    id: 'villa',
    label: { fr: 'Villa contemporaine avec piscine, vue aérienne', en: 'Contemporary villa with pool, aerial view', ar: 'فيلا عصرية مع مسبح، منظر جوي' },
    alt: { fr: 'Vue aérienne d’une villa contemporaine et de sa piscine', en: 'Aerial view of a contemporary villa and its pool', ar: 'منظر جوي لفيلا عصرية ومسبحها' },
    files: {
      portrait: { video: '/media/hero/villa/portrait.mp4', poster: '/media/hero/villa/portrait.avif', posterWebp: '/media/hero/villa/portrait.webp' },
      landscape: { video: '/media/hero/villa/landscape.mp4', poster: '/media/hero/villa/landscape.avif', posterWebp: '/media/hero/villa/landscape.webp' }
    },
    credit: { source: 'Pexels', url: 'https://www.pexels.com/video/aerial-view-of-modern-villa-with-pool-32456493', license: PEXELS_LICENSE }
  }
];

export const DEFAULT_HERO_CLIP_ID = 'hassan2';

/** Clip personnalisé : fichiers envoyés depuis l'admin (bucket public `site-media`). */
export interface CustomHeroClip {
  id: string;
  label: string;
  portraitUrl: string;
  landscapeUrl: string | null;
  portraitPoster: string;
  landscapePoster: string | null;
}

/** Ce que la page d'accueil rend réellement, usine ou personnalisé. */
export interface ResolvedHeroClip {
  id: string;
  alt: { fr: string; en: string; ar: string };
  portrait: { video: string; poster: string; posterWebp: string | null };
  landscape: { video: string; poster: string; posterWebp: string | null };
  credit: HeroClipCredit | null;
}

const CLIP_BY_ID = new Map(HERO_CLIPS.map((clip) => [clip.id, clip]));

/** Valeur enregistrée dans `site_settings` (clé `home.hero`). */
export interface HeroSetting {
  /** Identifiant d'un clip d'usine, ou `custom`. */
  clip: string;
  custom?: CustomHeroClip | null;
}

export function isSafeMediaUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  if (value.startsWith('/')) return /^\/[A-Za-z0-9_./-]+$/.test(value) && !value.includes('..');
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && /(^|\.)supabase\.co$/.test(url.hostname);
  } catch {
    return false;
  }
}

/** Valide la valeur de réglage ; `null` si elle est incohérente (on retombe alors sur l'usine). */
export function parseHeroSetting(value: unknown): HeroSetting | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Record<string, unknown>;
  if (typeof raw.clip !== 'string' || raw.clip.length > 64) return null;
  if (raw.clip !== 'custom') return { clip: raw.clip };
  const custom = raw.custom as Record<string, unknown> | null | undefined;
  if (!custom || typeof custom !== 'object') return null;
  if (typeof custom.id !== 'string' || !/^[a-z0-9][a-z0-9-]{0,60}$/.test(custom.id)) return null;
  if (!isSafeMediaUrl(custom.portraitUrl) || !isSafeMediaUrl(custom.portraitPoster)) return null;
  const landscapeUrl = custom.landscapeUrl == null ? null : isSafeMediaUrl(custom.landscapeUrl) ? custom.landscapeUrl : 'invalid';
  const landscapePoster = custom.landscapePoster == null ? null : isSafeMediaUrl(custom.landscapePoster) ? custom.landscapePoster : 'invalid';
  if (landscapeUrl === 'invalid' || landscapePoster === 'invalid') return null;
  return {
    clip: 'custom',
    custom: {
      id: custom.id,
      label: typeof custom.label === 'string' ? custom.label.slice(0, 120) : custom.id,
      portraitUrl: custom.portraitUrl,
      portraitPoster: custom.portraitPoster,
      landscapeUrl,
      landscapePoster
    }
  };
}

/** Résout le clip à afficher : réglage valide si possible, sinon clip d'usine par défaut. */
export function resolveHeroClip(setting: unknown): ResolvedHeroClip {
  const parsed = parseHeroSetting(setting);
  if (parsed?.clip === 'custom' && parsed.custom) {
    const custom = parsed.custom;
    return {
      id: custom.id,
      alt: { fr: custom.label, en: custom.label, ar: custom.label },
      portrait: { video: custom.portraitUrl, poster: custom.portraitPoster, posterWebp: null },
      landscape: {
        video: custom.landscapeUrl ?? custom.portraitUrl,
        poster: custom.landscapePoster ?? custom.portraitPoster,
        posterWebp: null
      },
      credit: null
    };
  }
  const clip = (parsed && CLIP_BY_ID.get(parsed.clip)) || CLIP_BY_ID.get(DEFAULT_HERO_CLIP_ID) || HERO_CLIPS[0];
  return {
    id: clip.id,
    alt: clip.alt,
    portrait: { ...clip.files.portrait },
    landscape: { ...clip.files.landscape },
    credit: clip.credit
  };
}
