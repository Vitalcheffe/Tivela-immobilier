import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isUsablePolygon, parsePolygon, pointInPolygon } from './polygon.ts';
import { isOptionExpired, optionExpiryIso } from './status.ts';
import { isAllowedTourUrl, sanitizeBrandAccent } from './tours.ts';
import { createDepositCheckout } from './deposit.ts';

test('polygon parsing keeps usable normalized shapes', () => {
  const polygon = parsePolygon([
    { x: 0.1, y: 0.1 },
    { x: 0.4, y: 0.1 },
    { x: 0.4, y: 0.5 },
    { x: 0.1, y: 0.5 }
  ]);
  assert.equal(isUsablePolygon(polygon), true);
  assert.equal(pointInPolygon({ x: 0.2, y: 0.2 }, polygon), true);
  assert.equal(pointInPolygon({ x: 0.9, y: 0.9 }, polygon), false);
});

test('tour embeds accept Matterport and Kuula https only', () => {
  assert.equal(isAllowedTourUrl('https://my.matterport.com/show/?m=abc'), true);
  assert.equal(isAllowedTourUrl('https://kuula.co/share/collection/xyz'), true);
  assert.equal(isAllowedTourUrl('https://evil.example/embed'), false);
  assert.equal(isAllowedTourUrl('javascript:alert(1)'), false);
});

test('brand accent rejects gold defaults', () => {
  assert.equal(sanitizeBrandAccent('#D4AF37'), '#111111');
  assert.equal(sanitizeBrandAccent('#1F4E79'), '#1F4E79');
});

test('48h option expiry is in the future then expires', () => {
  const start = new Date('2026-01-01T00:00:00.000Z');
  const expires = optionExpiryIso(start);
  assert.equal(isOptionExpired(expires, start), false);
  assert.equal(isOptionExpired(expires, new Date('2026-01-03T00:00:01.000Z')), true);
});

test('deposit checkout stays behind PAYMENTS_ENABLED', async () => {
  const previous = process.env.PAYMENTS_ENABLED;
  delete process.env.PAYMENTS_ENABLED;
  const result = await createDepositCheckout({
    amount: 10000,
    currency: 'MAD',
    email: 'buyer@example.com',
    successUrl: 'https://tivela.ma/fr/programmes',
    cancelUrl: 'https://tivela.ma/fr/programmes',
    label: 'Acompte lot'
  });
  assert.equal(result.enabled, false);
  assert.equal(result.reason, 'payments_disabled');
  if (previous === undefined) delete process.env.PAYMENTS_ENABLED;
  else process.env.PAYMENTS_ENABLED = previous;
});
