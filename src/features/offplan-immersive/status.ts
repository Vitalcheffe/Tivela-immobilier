import type { ImmersiveLocale, LotStatus } from './types';

export const LOT_STATUSES: LotStatus[] = ['disponible', 'optionne', 'reserve', 'vendu'];

export function asLotStatus(value: unknown): LotStatus {
  if (value === 'optionne' || value === 'reserve' || value === 'vendu' || value === 'disponible') return value;
  return 'disponible';
}

export function lotStatusLabel(status: LotStatus, locale: ImmersiveLocale): string {
  const labels: Record<LotStatus, Record<ImmersiveLocale, string>> = {
    disponible: { fr: 'Disponible', en: 'Available', ar: 'متاح' },
    optionne: { fr: 'Option 48 h', en: '48 h hold', ar: 'خيار 48 ساعة' },
    reserve: { fr: 'Réservé', en: 'Reserved', ar: 'محجوز' },
    vendu: { fr: 'Vendu', en: 'Sold', ar: 'مباع' }
  };
  return labels[status][locale];
}

export function lotStatusFill(status: LotStatus): string {
  if (status === 'disponible') return 'rgba(31, 122, 77, 0.42)';
  if (status === 'optionne') return 'rgba(92, 88, 82, 0.38)';
  if (status === 'reserve') return 'rgba(59, 91, 255, 0.32)';
  return 'rgba(17, 17, 17, 0.46)';
}

export function lotStatusStroke(status: LotStatus): string {
  if (status === 'disponible') return '#1F7A4D';
  if (status === 'optionne') return '#5C5852';
  if (status === 'reserve') return '#3B5BFF';
  return '#111111';
}

export function optionExpiryIso(from = new Date()): string {
  return new Date(from.getTime() + 48 * 60 * 60 * 1000).toISOString();
}

export function isOptionExpired(expiresAt: string | null | undefined, now = new Date()): boolean {
  if (!expiresAt) return false;
  const at = Date.parse(expiresAt);
  return Number.isFinite(at) && at <= now.getTime();
}
