import assert from 'node:assert/strict';
import { test } from 'node:test';
import { rankRecommendations } from './rank.ts';

test('recommendations stay on published catalog signals', () => {
  const ranked = rankRecommendations(
    [
      { slug: 'a', city: 'casablanca', category: 'villa', base_price: 4_000_000, currency: 'MAD' },
      { slug: 'b', city: 'dubai', category: 'penthouse', base_price: 3_000_000, currency: 'AED' },
      { slug: 'c', city: 'casablanca', category: 'villa', base_price: 5_000_000, currency: 'MAD' }
    ],
    { favorites: ['a'], viewed: [], city: null }
  );
  assert.deepEqual(
    ranked.map((item) => item.slug),
    ['c']
  );
});
