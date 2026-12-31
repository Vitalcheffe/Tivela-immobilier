import assert from 'node:assert/strict';
import { test } from 'node:test';
import { computeInvestment, DEFAULT_INVEST } from './calculator.ts';
import { checkGoldenVisa, checkPropertyResidence } from './golden-visa.ts';
import { moroccoHabitationTax, moroccoRentalTax, moroccoTpi } from './tax.ts';
import { zoneIndexable } from '../quartiers/indexable.ts';
import { heatValueForZone } from '../market-data/heat.ts';
import { listingCellsFromProperties } from '../market-data/stats.ts';
import type { ZoneMedian } from '../../lib/data/index.ts';
import type { Property } from '../../lib/types.ts';

test('taxe habitation uses published brackets and 75% primary abatement', () => {
  assert.equal(moroccoHabitationTax(4_000, false, false), 0);
  assert.equal(Math.round(moroccoHabitationTax(10_000, false, false)), 500);
  const primary = moroccoHabitationTax(40_000, true, false);
  const rented = moroccoHabitationTax(40_000, false, false);
  assert.ok(primary < rented);
});

test('TPI applies 20% or 3% minimum and primary residence rule', () => {
  const gain = moroccoTpi({ salePrice: 2_000_000, acquisitionCost: 1_000_000, primaryResidenceExempt: false });
  assert.equal(gain.tax, 200_000);
  const thin = moroccoTpi({ salePrice: 2_000_000, acquisitionCost: 1_950_000, primaryResidenceExempt: false });
  assert.equal(thin.tax, 60_000);
  const home = moroccoTpi({ salePrice: 5_000_000, acquisitionCost: 3_000_000, primaryResidenceExempt: true });
  assert.equal(home.tax, 30_000);
});

test('liberatoire rental tax is 20% of gross rent', () => {
  assert.equal(moroccoRentalTax(100_000, 'liberatoire'), 20_000);
});

test('investor calculator reuses mortgage and returns yields', () => {
  const result = computeInvestment({ ...DEFAULT_INVEST, monthlyRentLong: 12_000 });
  assert.ok(result.grossYieldPct > 0);
  assert.ok(result.monthlyMortgage > 0);
  assert.ok(result.acquisitionFees > 0);
});

test('golden visa requires 2e6 AED and published conditions', () => {
  const fail = checkGoldenVisa({
    totalValueAed: 1_500_000,
    offPlan: false,
    approvedDeveloper: true,
    mortgaged: false,
    localBank: true,
    healthInsurance: true,
    jointShareAed: null
  });
  assert.equal(fail.eligible, false);
  const ok = checkGoldenVisa({
    totalValueAed: 2_000_000,
    offPlan: true,
    approvedDeveloper: true,
    mortgaged: true,
    localBank: true,
    healthInsurance: true,
    jointShareAed: null
  });
  assert.equal(ok.eligible, true);
  const residence = checkPropertyResidence({
    ownsDubaiFreehold: true,
    constructedHabitable: true,
    monthlyIncomeAed: 10_000,
    solvent: false
  });
  assert.equal(residence.eligible, true);
});

test('zone indexable only with sample >= 20', () => {
  assert.equal(zoneIndexable({ is_active: true, median_price_per_sqm: 12000, sample_count: 16 }), false);
  assert.equal(zoneIndexable({ is_active: true, median_price_per_sqm: 12000, sample_count: 42 }), true);
});

test('rent heatmap stays insufficient without rent listings', () => {
  const zone = {
    slug: 'jvc',
    city: 'dubai',
    cityLabel: { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' },
    country: 'AE',
    emirate: 'dubai',
    emirateLabel: null,
    name: { fr: 'JVC', en: 'JVC', ar: 'JVC' },
    currency: 'AED',
    assetClass: 'apartment',
    medianPricePerSqm: 12917,
    p25PricePerSqm: 11000,
    p75PricePerSqm: 14000,
    grossYieldPct: 7.2,
    sampleCount: 2468,
    confidence: 'high',
    yoyDeltaPct: 0,
    transferFeeRate: 4,
    lat: 25,
    lng: 55,
    nearbySlugs: [],
    description: { fr: '', en: '', ar: '' },
    source: null
  } as ZoneMedian;
  const cell = heatValueForZone({
    zone,
    intent: 'rent',
    type: 'all',
    listings: [],
    intel: [],
    snapshots: [],
    period: null
  });
  assert.equal(cell.source, 'insufficient');
  assert.equal(cell.value, null);
});

test('listing cells ignore demo rows', () => {
  const demo = {
    id: '1',
    slug: 'demo',
    developer_id: 'd',
    category: 'villa',
    status: 'ready',
    title_fr: 'x',
    title_en: 'x',
    title_ar: 'x',
    description_fr: '',
    description_en: '',
    description_ar: '',
    city: 'casablanca',
    neighborhood_slug: 'anfa-prestige',
    base_price: 8_000_000,
    currency: 'MAD',
    surface_min: 320,
    surface_max: 320,
    bedrooms_min: 4,
    bedrooms_max: 4,
    delivery: '',
    estimated_yield: 4,
    payment_plan: [],
    gallery: [],
    tags_fr: [],
    tags_en: [],
    tags_ar: [],
    lat: 33,
    lng: -7,
    featured: false,
    is_demo: true
  } as Property;
  assert.equal(listingCellsFromProperties([demo]).length, 0);
});
