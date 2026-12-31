import assert from 'node:assert/strict';
import { test } from 'node:test';
import { placeLabel, typeLabel } from './place-labels.ts';
import { buildMarketIndicators, snapshotLooksLikeIpaiPrice } from './market/indicators.ts';
import { bandLooksEstimated, isGenericZoneSource, zoneSourceLabel } from './market/provenance.ts';

test('hub labels are localized and never leave Arabic cities in Latin script', () => {
  assert.equal(placeLabel('casablanca', 'ar'), 'الدار البيضاء');
  assert.equal(placeLabel('dubai', 'fr'), 'Dubaï');
  assert.equal(placeLabel('dubai', 'en'), 'Dubai');
  assert.equal(typeLabel('appartement', 'fr'), 'Appartement');
  assert.equal(typeLabel('appartement', 'en'), 'Apartment');
  assert.equal(typeLabel('appartement', 'ar'), 'شقة');
});

test('market indicators publish dated T3-2026 IPAI movement, never IPAI as a dirham source', () => {
  const cards = buildMarketIndicators([]);
  const national = cards.find((card) => card.id === 'ipai-national-yoy');
  assert.ok(national);
  assert.equal(national?.period, 'T3-2026');
  assert.equal(national?.value, '-0.2');
  assert.equal(cards.some((card) => /IPAI/.test(card.source) && /MAD/.test(card.unit.fr)), false);
  assert.equal(snapshotLooksLikeIpaiPrice('BAM–ANCFCC (IPAI) — indicatif', 'MAD / m²'), true);
});

test('generic IPAI source strings are treated as overclaims', () => {
  assert.equal(isGenericZoneSource('BAM-ANCFCC IPAI / DLD — agrégats anonymisés'), true);
  assert.match(zoneSourceLabel({ source: 'BAM-ANCFCC IPAI / DLD — agrégats anonymisés', median_price_per_sqm: 18600, country: 'MA' }, 'fr'), /IPAI/);
  assert.equal(bandLooksEstimated(18600, 15810, 21390), true);
});
