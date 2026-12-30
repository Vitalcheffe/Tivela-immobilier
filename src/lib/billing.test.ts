import assert from 'node:assert/strict';
import { test } from 'node:test';
import { paymentsEnabled, planLimits, resolveAccountPlan, withinLimit } from './billing.ts';

test('payments stay off until the feature flag is set', () => {
  const previous = process.env.PAYMENTS_ENABLED;
  delete process.env.PAYMENTS_ENABLED;
  assert.equal(paymentsEnabled(), false);
  process.env.PAYMENTS_ENABLED = 'true';
  assert.equal(paymentsEnabled(), true);
  if (previous === undefined) delete process.env.PAYMENTS_ENABLED;
  else process.env.PAYMENTS_ENABLED = previous;
});

test('free accounts keep a hard listing cap', () => {
  assert.equal(resolveAccountPlan({ role: 'seller', accountTier: 'basic' }), 'free');
  assert.equal(planLimits('free').listingLimit, 3);
  assert.equal(withinLimit(3, 3), false);
  assert.equal(withinLimit(2, 3), true);
});

test('premium and agency pro raise seats and listings', () => {
  assert.equal(resolveAccountPlan({ accountTier: 'premium' }), 'premium');
  assert.equal(planLimits('agence_pro').seats, 5);
  assert.equal(planLimits('promoteur').programmeLimit, 8);
});
