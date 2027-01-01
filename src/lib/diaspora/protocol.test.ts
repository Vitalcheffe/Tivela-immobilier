import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DIASPORA_SOURCES, DIASPORA_STEPS, diasporaSource } from './protocol.ts';
import { diasporaProgressPct, sanitizeDiasporaProgress } from './progress.ts';
import { areaForBudget, rankZonesForBudget, type DiasporaZoneRow } from './zones.ts';
import { moroccoAcquisitionQuote } from '../fees/schedule.ts';

test('diaspora protocol has seven sourced steps in FR EN AR', () => {
  assert.equal(DIASPORA_STEPS.length, 7);
  for (const step of DIASPORA_STEPS) {
    for (const locale of ['fr', 'en', 'ar'] as const) {
      assert.ok(step.title[locale].trim().length > 3, `${step.id} ${locale}`);
    }
    assert.ok(step.facts.length >= 1, step.id);
    for (const fact of step.facts) {
      const source = diasporaSource(fact.sourceId);
      assert.ok(source, fact.id);
      assert.match(source!.href, /^https:\/\//);
      assert.match(source!.dated, /^\d{4}-\d{2}-\d{2}$/);
      for (const locale of ['fr', 'en', 'ar'] as const) {
        assert.ok(fact.text[locale].trim().length > 20, `${fact.id} ${locale}`);
      }
    }
  }
  assert.equal(Object.keys(DIASPORA_SOURCES).length >= 8, true);
});

test('diaspora progress sanitizes unknown keys and scores completion', () => {
  const clean = sanitizeDiasporaProgress({
    completed: ['budget', 'nope', 'budget', 'after'],
    checks: ['trace-fx', 'invented'],
    budget: 2_000_000,
    currency: 'EUR',
    corridor: 'MA',
    zoneSlug: 'gauthier',
    price: -4
  });
  assert.deepEqual(clean.completed, ['budget', 'after']);
  assert.deepEqual(clean.checks, ['trace-fx']);
  assert.equal(clean.price, null);
  assert.equal(diasporaProgressPct(clean), 29);
});

test('zone ranking uses live medians and the shared Morocco fee schedule', () => {
  const zones: DiasporaZoneRow[] = [
    {
      slug: 'gauthier',
      city: 'casablanca',
      country: 'MA',
      name: { fr: 'Gauthier', en: 'Gauthier', ar: 'غوتيي' },
      cityLabel: { fr: 'Casablanca', en: 'Casablanca', ar: 'الدار البيضاء' },
      currency: 'MAD',
      medianPricePerSqm: 20_000,
      grossYieldPct: 4.5,
      sampleCount: 40,
      yoyDeltaPct: -0.1,
      source: 'Agrégat Tivela'
    }
  ];
  const ranked = rankZonesForBudget(zones, 2_000_000, 'MAD');
  assert.equal(ranked[0]?.areaSqm, 100);
  assert.equal(areaForBudget(2_000_000, 'MAD', zones[0]!), 100);
  const quote = moroccoAcquisitionQuote(2_000_000);
  assert.ok(quote.totalAcquisition > 2_000_000);
  assert.ok(quote.lines.some((line) => line.id === 'registration'));
});
