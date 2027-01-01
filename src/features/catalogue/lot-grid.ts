import type { ProgrammeLot } from '@/features/offplan-immersive/types';

export interface LotGridCell {
  floor: string;
  stack: string;
  lot: ProgrammeLot | null;
}

export interface LotGrid {
  floors: string[];
  stacks: string[];
  cells: LotGridCell[];
}

function floorKey(lot: ProgrammeLot): string {
  return (lot.floor_label || '').trim() || '—';
}

function stackKey(lot: ProgrammeLot): string {
  const stack = (lot.stack || '').trim();
  if (stack) return stack;
  const code = lot.code.trim();
  const match = code.match(/[-_/ ]([A-Za-z0-9]+)$/);
  return match?.[1] || code;
}

function floorRank(label: string): number {
  const n = Number(String(label).replace(/[^\d.-]/g, ''));
  return Number.isFinite(n) ? n : -999;
}

export function buildLotGrid(lots: ProgrammeLot[]): LotGrid {
  const floors = Array.from(new Set(lots.map(floorKey))).sort((a, b) => floorRank(b) - floorRank(a) || a.localeCompare(b));
  const stacks = Array.from(new Set(lots.map(stackKey))).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const byKey = new Map(lots.map((lot) => [`${floorKey(lot)}::${stackKey(lot)}`, lot]));
  const cells: LotGridCell[] = [];
  for (const floor of floors) {
    for (const stack of stacks) {
      cells.push({ floor, stack, lot: byKey.get(`${floor}::${stack}`) ?? null });
    }
  }
  return { floors, stacks, cells };
}

export function lotPricePerSqm(lot: ProgrammeLot): number | null {
  if (lot.price == null || lot.surface == null || lot.surface <= 0) return null;
  return lot.price / lot.surface;
}

export function programmePricePerSqm(priceFrom: number | null, surface: number | null): number | null {
  if (priceFrom == null || surface == null || surface <= 0) return null;
  return priceFrom / surface;
}

export function vsMedianPct(pricePerSqm: number | null, median: number | null): number | null {
  if (pricePerSqm == null || median == null || median <= 0) return null;
  return ((pricePerSqm - median) / median) * 100;
}
