import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FALLBACK_RATES } from '../constants';
import { areaForBudget, compareMedians, medianInCurrency } from './compare-currency.ts';

const jvc = { medianPricePerSqm: 12917, currency: 'AED' as const };
const casaAnfa = { medianPricePerSqm: 24500, currency: 'MAD' as const };

test('JVC is not cheaper than Casa Anfa once both prices share one currency', () => {
  const jvcMad = medianInCurrency(jvc, 'MAD', FALLBACK_RATES);
  const anfaMad = medianInCurrency(casaAnfa, 'MAD', FALLBACK_RATES);
  assert.ok(jvcMad > anfaMad, `expected JVC ${jvcMad} MAD/m² above Casa Anfa ${anfaMad}`);
  assert.ok(compareMedians(jvc, casaAnfa, 'MAD', FALLBACK_RATES) > 0);
  assert.ok(compareMedians(jvc, casaAnfa, 'AED', FALLBACK_RATES) > 0);
});

test('a MAD budget buys fewer square metres in JVC than in Casa Anfa', () => {
  const budget = 3_000_000;
  assert.ok(areaForBudget(budget, 'MAD', jvc, FALLBACK_RATES) < areaForBudget(budget, 'MAD', casaAnfa, FALLBACK_RATES));
});
