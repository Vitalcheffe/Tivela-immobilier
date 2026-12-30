import { formatNumber, formatPercent } from '@/lib/currency';

function visibleSpaces(value: string): string {
  return value.replace(/[\u202f\u00a0]/g, ' ');
}

export function formatMapNumber(value: number, locale: string, digits = 0): string {
  return visibleSpaces(formatNumber(value, locale, digits));
}

export function formatMapPercent(value: number, locale: string): string {
  return visibleSpaces(formatPercent(value, locale));
}

export function formatSignedPercent(value: number, locale: string): string {
  const formatted = formatMapPercent(Math.abs(value), locale);
  if (value > 0) return `+${formatted}`;
  if (value < 0) return `−${formatted}`;
  return formatted;
}
