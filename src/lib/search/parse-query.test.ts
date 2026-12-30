import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseSearchQuery } from './parse-query.ts';

const zones = [
  { slug: 'gueliz', city: 'marrakech', country: 'MA' as const, names: ['Guéliz', 'Gueliz', 'كيليز'] },
  { slug: 'jvc', city: 'dubai', country: 'AE' as const, names: ['JVC', 'Jumeirah Village Circle'] }
];

test('parses a French villa search with budget and yield', () => {
  const parsed = parseSearchQuery('villa Marrakech 5M rendement 6%', zones);
  assert.equal(parsed.type, 'villa');
  assert.equal(parsed.city, 'marrakech');
  assert.equal(parsed.budget, 5_000_000);
  assert.equal(parsed.minYield, 6);
  assert.equal(parsed.hub, 'MA');
});

test('parses English and Arabic city queries', () => {
  const english = parseSearchQuery('apartment Dubai 2M AED', zones);
  assert.equal(english.city, 'dubai');
  assert.equal(english.currency, 'AED');
  assert.equal(english.budget, 2_000_000);
  assert.equal(english.type, 'apartment');

  const arabic = parseSearchQuery('فيلا مراكش 4 مليون', zones);
  assert.equal(arabic.city, 'marrakech');
  assert.equal(arabic.type, 'villa');
  assert.equal(arabic.budget, 4_000_000);
});

test('matches a zone name from the live catalogue', () => {
  const parsed = parseSearchQuery('JVC 3 chambres', zones);
  assert.equal(parsed.zoneSlug, 'jvc');
  assert.equal(parsed.city, 'dubai');
  assert.equal(parsed.bedrooms, 3);
});
