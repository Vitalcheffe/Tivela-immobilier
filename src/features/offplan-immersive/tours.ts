const TOUR_HOSTS = [
  'my.matterport.com',
  'matterport.com',
  'kuula.co',
  'www.kuula.co',
  'momento360.com',
  'www.momento360.com',
  'roundme.com',
  'www.roundme.com',
  'youtube.com',
  'www.youtube.com',
  'youtu.be',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
  'vimeo.com',
  'www.vimeo.com',
  'player.vimeo.com'
];

export function tourEmbedUrl(raw: string): string | null {
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:') return null;
    if (url.hostname === 'youtu.be') {
      const id = url.pathname.replace('/', '');
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    if (url.hostname.endsWith('youtube.com') || url.hostname.endsWith('youtube-nocookie.com')) {
      const id = url.searchParams.get('v') || url.pathname.split('/').filter(Boolean).pop();
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    if (url.hostname.endsWith('vimeo.com')) {
      const id = url.pathname.split('/').filter(Boolean).pop();
      return id ? `https://player.vimeo.com/video/${id}` : null;
    }
    return isAllowedTourUrl(raw) ? raw : null;
  } catch {
    return null;
  }
}

export function isAllowedTourUrl(raw: string): boolean {
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:') return false;
    return TOUR_HOSTS.some((host) => url.hostname === host || url.hostname.endsWith(`.${host}`));
  } catch {
    return false;
  }
}

export function isHlsUrl(url: string): boolean {
  return /\.m3u8($|\?)/i.test(url);
}

export function isSafeMediaUrl(raw: string): boolean {
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return raw.startsWith('/');
  }
}

const GOLD = new Set(['#d4af37', '#c9a962', '#b8963e', '#c5a059', '#b89b5e', '#c4a574']);

export function sanitizeBrandAccent(raw: string | null | undefined): string {
  const value = (raw ?? '').trim();
  if (!/^#[0-9a-fA-F]{6}$/.test(value)) return '#111111';
  if (GOLD.has(value.toLowerCase())) return '#111111';
  return value;
}
