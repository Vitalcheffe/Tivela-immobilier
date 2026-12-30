import assert from 'node:assert/strict';
import { test } from 'node:test';
import { conversionRate, mayAutoPublish, searchMatchesListing, slugifyListing } from './listing-workflow.ts';

test('only verified premium or managed organisations auto-publish', () => {
  assert.equal(mayAutoPublish({ role: 'seller', accountTier: 'premium', managed: true }), false);
  assert.equal(mayAutoPublish({ role: 'agency_owner', agencyVerified: true, agencyTier: 'basic' }), false);
  assert.equal(mayAutoPublish({ role: 'agency_owner', agencyVerified: true, agencyTier: 'premium' }), true);
  assert.equal(mayAutoPublish({ role: 'agency_member', agencyVerified: false, agencyManaged: true }), false);
  assert.equal(mayAutoPublish({ role: 'developer', managed: true }), true);
  assert.equal(mayAutoPublish({ role: 'developer', accountTier: 'basic' }), false);
});

test('saved search matches city, category and price in the same currency', () => {
  const listing = { city: 'casablanca', category: 'villa', base_price: 4_000_000, currency: 'MAD' };
  assert.equal(searchMatchesListing({ city: 'casablanca', max_price: 5_000_000, currency: 'MAD' }, listing), true);
  assert.equal(searchMatchesListing({ city: 'dubai' }, listing), false);
  assert.equal(searchMatchesListing({ max_price: 3_000_000, currency: 'MAD' }, listing), false);
  assert.equal(searchMatchesListing({ max_price: 1, currency: 'AED' }, listing), true);
});

test('slug and conversion stay bounded', () => {
  assert.equal(slugifyListing('Villa Anfa — Jardin'), 'villa-anfa-jardin');
  assert.equal(conversionRate(2, 40), 5);
  assert.equal(conversionRate(1, 0), null);
});
