import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  alertTriggered,
  sanitizeInvestorDesk,
  ticketAreaSqm,
  watchlistRows,
  zonesMeetingYield
} from './desk.ts';
import type { DiasporaZoneRow } from '../diaspora/zones.ts';

const zones: DiasporaZoneRow[] = [
  {
    slug: 'gauthier',
    city: 'casablanca',
    country: 'MA',
    name: { fr: 'Gauthier', en: 'Gauthier', ar: 'غوتيي' },
    cityLabel: { fr: 'Casablanca', en: 'Casablanca', ar: 'الدار البيضاء' },
    currency: 'MAD',
    medianPricePerSqm: 20_000,
    grossYieldPct: 4.8,
    sampleCount: 40,
    yoyDeltaPct: -0.1,
    source: 'Agrégat Tivela'
  },
  {
    slug: 'marina',
    city: 'dubai',
    country: 'AE',
    name: { fr: 'Marina', en: 'Marina', ar: 'المارينا' },
    cityLabel: { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' },
    currency: 'AED',
    medianPricePerSqm: 22_000,
    grossYieldPct: 6.1,
    sampleCount: 30,
    yoyDeltaPct: 1.2,
    source: 'Agrégat Tivela'
  }
];

test('investor desk keeps only live watchlist rows and yield matches', () => {
  const desk = sanitizeInvestorDesk({
    ticket: 2_000_000,
    currency: 'MAD',
    targetYieldPct: 5,
    watchlist: ['gauthier', 'missing', 'marina'],
    memos: [],
    alerts: [{ id: 'a1', zoneSlug: 'marina', kind: 'yield', threshold: 6, active: true }]
  });
  assert.deepEqual(
    watchlistRows(desk, zones).map((zone) => zone.slug),
    ['gauthier', 'marina']
  );
  assert.deepEqual(
    zonesMeetingYield(zones, desk.targetYieldPct).map((zone) => zone.slug),
    ['marina']
  );
  assert.equal(ticketAreaSqm(2_000_000, 'MAD', zones[0]!), 100);
  assert.equal(alertTriggered(desk.alerts[0]!, zones[1]), true);
});

test('investor desk drops invented memo figures without a live median', () => {
  const desk = sanitizeInvestorDesk({
    memos: [{ id: 'm1', zoneSlug: 'gauthier', title: 'Note', ticket: 1, currency: 'MAD' }]
  });
  assert.equal(desk.memos.length, 0);
});
