const TOUR_HOSTS = [
  'my.matterport.com',
  'matterport.com',
  'kuula.co',
  'www.kuula.co',
  'momento360.com',
  'www.momento360.com',
  'roundme.com',
  'www.roundme.com'
];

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
