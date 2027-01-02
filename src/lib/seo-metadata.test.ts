import assert from 'node:assert/strict';
import { test } from 'node:test';
import { placeLabel, typeLabel } from './place-labels.ts';
import { buildMarketIndicators, snapshotLooksLikeIpaiPrice } from './market/indicators.ts';
import { bandLooksEstimated, isGenericZoneSource, zoneSourceLabel } from './market/provenance.ts';
import { ipaiPeriodLabel } from '../data/ipai-anchors.ts';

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
  assert.equal(national?.period.fr, 'T3-2026');
  assert.equal(national?.value, '-0.2');
  assert.equal(cards.some((card) => /IPAI/.test(card.source.fr) && /MAD/.test(card.unit.fr)), false);
  assert.equal(snapshotLooksLikeIpaiPrice('BAM–ANCFCC (IPAI) — indicatif', 'MAD / m²'), true);
});

const INDICATOR_ZONES = [
  { city: 'casablanca', median_price_per_sqm: 19_275, updated_at: '2026-12-30T10:00:00Z' },
  { city: 'dubai', median_price_per_sqm: 25_209, updated_at: '2026-12-30T10:00:00Z' }
];
const FRENCH_ONLY = /Agrégat|publiées|seuil|vigueur|délivre|T3-2026/;

test('indicator source and period labels never show French outside the French locale', () => {
  for (const locale of ['en', 'ar'] as const) {
    for (const card of buildMarketIndicators(INDICATOR_ZONES, locale)) {
      for (const text of [card.source[locale], card.period[locale], card.label[locale], card.unit[locale]]) {
        assert.doesNotMatch(text, FRENCH_ONLY, `${card.id} ${locale}: ${text}`);
      }
    }
  }
  const en = buildMarketIndicators(INDICATOR_ZONES, 'en').find((card) => card.id === 'ipai-national-yoy');
  const ar = buildMarketIndicators(INDICATOR_ZONES, 'ar').find((card) => card.id === 'ipai-national-yoy');
  assert.equal(en?.period.en, 'Q3-2026');
  assert.equal(ar?.period.ar, 'الربع الثالث 2026');
  assert.equal(buildMarketIndicators(INDICATOR_ZONES, 'fr').find((card) => card.id === 'tivela-casa-median')?.source.fr, 'Agrégat Tivela des zones publiées');
});

test('IPAI quarter labels localize the French T notation and leave other periods untouched', () => {
  assert.equal(ipaiPeriodLabel('T3-2026', 'fr'), 'T3-2026');
  assert.equal(ipaiPeriodLabel('T3-2026', 'en'), 'Q3-2026');
  assert.equal(ipaiPeriodLabel('T1-2006', 'ar'), 'الربع الأول 2006');
  assert.equal(ipaiPeriodLabel('2027-01', 'en'), '2027-01');
});

test('indicator values follow the shared locale number formatter', () => {
  const value = (locale: 'fr' | 'en' | 'ar') => buildMarketIndicators(INDICATOR_ZONES, locale).find((card) => card.id === 'tivela-casa-median')?.value;
  assert.equal(value('fr'), '19 275');
  assert.equal(value('en'), '19,275');
  assert.equal(value('ar'), '19,275');
});

test('generic IPAI source strings are treated as overclaims', () => {
  assert.equal(isGenericZoneSource('BAM-ANCFCC IPAI / DLD — agrégats anonymisés'), true);
  assert.match(zoneSourceLabel({ source: 'BAM-ANCFCC IPAI / DLD — agrégats anonymisés', median_price_per_sqm: 18600, country: 'MA' }, 'fr'), /IPAI/);
  assert.equal(bandLooksEstimated(18600, 15810, 21390), true);
});
