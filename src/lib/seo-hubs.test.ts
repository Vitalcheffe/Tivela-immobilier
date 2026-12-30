import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cityMedian, hubIndexable, zonesForType } from './seo-hubs.ts';
import type { MarketZone } from './types.ts';

function zone(partial: Partial<MarketZone>): MarketZone {
  return {
    id: '1',
    slug: 'anfa',
    city: 'casablanca',
    city_label_fr: 'Casablanca',
    city_label_en: 'Casablanca',
    city_label_ar: 'الدار البيضاء',
    country: 'MA',
    emirate: null,
    emirate_label_fr: null,
    emirate_label_en: null,
    emirate_label_ar: null,
    name_fr: 'Anfa',
    name_en: 'Anfa',
    name_ar: 'أنفا',
    currency: 'MAD',
    asset_class: 'apartment',
    median_price_per_sqm: 20000,
    p25_price_per_sqm: null,
    p75_price_per_sqm: null,
    gross_yield_pct: 4.2,
    yoy_delta_pct: null,
    sample_count: 12,
    confidence: 'medium',
    transfer_fee_rate: null,
    lat: 0,
    lng: 0,
    nearby_slugs: [],
    description_fr: null,
    description_en: null,
    description_ar: null,
    is_active: true,
    source: null,
    updated_at: null,
    ...partial
  };
}

test('hub pages stay unpublished without real zone medians', () => {
  assert.equal(hubIndexable([]), false);
  assert.equal(hubIndexable([zone({ median_price_per_sqm: 0 })]), false);
  assert.equal(hubIndexable([zone({})]), true);
});

test('type hubs only keep matching asset classes and city medians use real samples', () => {
  const rows = [zone({}), zone({ slug: 'villa', asset_class: 'villa', median_price_per_sqm: 30000, gross_yield_pct: 3.8 })];
  assert.equal(zonesForType(rows, 'villa').length, 1);
  assert.equal(cityMedian(rows)?.price, 25000);
  assert.equal(cityMedian(rows)?.sample, 24);
});
