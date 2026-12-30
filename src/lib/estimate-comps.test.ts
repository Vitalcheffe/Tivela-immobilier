import assert from 'node:assert/strict';
import { test } from 'node:test';
import { blendEstimate, type ListingComp } from './estimate-comps.ts';
import type { ZoneMedian } from './data';

const zone: ZoneMedian = {
  slug: 'anfa-prestige',
  city: 'casablanca',
  name: { fr: 'Anfa', en: 'Anfa', ar: 'أنفا' },
  cityLabel: { fr: 'Casablanca', en: 'Casablanca', ar: 'الدار البيضاء' },
  country: 'MA',
  emirate: null,
  emirateLabel: null,
  currency: 'MAD',
  assetClass: 'apartment',
  medianPricePerSqm: 28000,
  p25PricePerSqm: 24000,
  p75PricePerSqm: 32000,
  grossYieldPct: 4.5,
  sampleCount: 24,
  confidence: 'medium',
  yoyDeltaPct: 0,
  transferFeeRate: null,
  lat: 33.58,
  lng: -7.63,
  nearbySlugs: [],
  description: { fr: '', en: '', ar: '' },
  source: null
};

const input = {
  city: 'casablanca',
  zone: 'anfa-prestige',
  propertyType: 'apartment' as const,
  surfaceSqm: 120
};

test('honest note when fewer than three live listings exist', () => {
  const result = blendEstimate(input, zone, []);
  assert.equal(result.insufficientListings, true);
  assert.match(result.dataNote.fr, /Pas assez/);
  assert.equal(result.listingSample, 0);
});

test('blends listing comps when the local sample is large enough', () => {
  const listings: ListingComp[] = [1, 2, 3].map((n) => ({
    slug: `lst-${n}`,
    city: 'casablanca',
    neighborhood_slug: 'anfa-prestige',
    category: 'villa',
    base_price: 3_600_000,
    currency: 'MAD',
    surface_min: 120,
    surface_max: 120
  }));
  const result = blendEstimate(input, zone, listings);
  assert.equal(result.insufficientListings, false);
  assert.equal(result.listingSample, 3);
  assert.ok(result.mid > 0);
});
