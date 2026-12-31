import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildSalesPace, funnelStageLabel } from './sales-pace.ts';

test('sales funnel computes conversions and an honest sellout projection', () => {
  const pace = buildSalesPace({
    views90d: 1200,
    leads: 60,
    visits: 18,
    reservations: 9,
    signatures: 5,
    unitsTotal: 40,
    reservations90d: 6
  });
  // entonnoir
  assert.deepEqual(
    pace.stages.map((s) => s.count),
    [1200, 60, 18, 9, 5]
  );
  assert.equal(pace.stages[1].pctOfViews, 5, 'leads = 5 % des vues');
  assert.equal(pace.stages[1].conversionFromPrev, 5);
  assert.equal(pace.stages[2].conversionFromPrev, 30);
  assert.equal(pace.stages[3].conversionFromPrev, 50);
  assert.equal(pace.stages[4].conversionFromPrev, 56);
  // rythme : 6 réservations sur ~12,86 semaines ≈ 0,5/semaine
  assert.equal(pace.pacePerWeek, 0.5);
  // projection : 35 lots restants / 0,5 par semaine = 70 semaines ≈ 16,1 mois
  assert.equal(pace.unitsRemaining, 35);
  assert.equal(pace.weeksToSellout, 70);
  assert.equal(pace.monthsToSellout, 16.1);
});

test('no observed pace means no projection, not an invented one', () => {
  const pace = buildSalesPace({
    views90d: 200,
    leads: 3,
    visits: 0,
    reservations: 0,
    signatures: 0,
    unitsTotal: 30,
    reservations90d: 0
  });
  assert.equal(pace.pacePerWeek, 0);
  assert.equal(pace.weeksToSellout, null, 'sans rythme, pas de projection');
  assert.equal(pace.monthsToSellout, null);
  // conversions honnêtes : 0 visite → conversion null (pas 0 %)
  assert.equal(pace.stages[2].conversionFromPrev, 0);
  assert.equal(pace.stages[3].conversionFromPrev, null);
});

test('sold-out programme has no remaining units to project', () => {
  const pace = buildSalesPace({
    views90d: 500,
    leads: 40,
    visits: 20,
    reservations: 30,
    signatures: 30,
    unitsTotal: 30,
    reservations90d: 10
  });
  assert.equal(pace.unitsRemaining, 0);
  assert.equal(pace.weeksToSellout, null, 'programme soldé → rien à projeter');
  assert.equal(pace.stages[4].count, 30);
});

test('funnel stage labels exist in all three locales', () => {
  for (const key of ['views', 'leads', 'visits', 'reservations', 'signatures'] as const) {
    for (const locale of ['fr', 'en', 'ar'] as const) {
      const label = funnelStageLabel(key, locale);
      assert.ok(label.length > 2, `${key}/${locale} vide`);
    }
  }
});
