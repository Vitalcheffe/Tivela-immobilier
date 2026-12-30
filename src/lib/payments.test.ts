import assert from 'node:assert/strict';
import { test } from 'node:test';
import { availableProviders, createCheckout } from './payments.ts';

test('checkout adapters stay idle while payments are flagged off', async () => {
  const previous = process.env.PAYMENTS_ENABLED;
  delete process.env.PAYMENTS_ENABLED;
  assert.deepEqual(availableProviders(), []);
  const result = await createCheckout({
    plan: 'agence_pro',
    interval: 'monthly',
    currency: 'MAD',
    email: 'agence@example.com',
    successUrl: 'https://tivela.ma/fr/tarifs',
    cancelUrl: 'https://tivela.ma/fr/tarifs'
  });
  assert.equal(result.enabled, false);
  assert.equal(result.reason, 'payments_disabled');
  assert.equal(result.url, null);
  if (previous === undefined) delete process.env.PAYMENTS_ENABLED;
  else process.env.PAYMENTS_ENABLED = previous;
});
