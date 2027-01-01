import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pathForLocale } from './locale-switch.ts';

test('language switch keeps the invest hub on the locale alias', () => {
  assert.equal(pathForLocale('/investir', 'en'), '/invest');
  assert.equal(pathForLocale('/invest', 'fr'), '/investir');
  assert.equal(pathForLocale('/invest', 'ar'), '/investir');
  assert.equal(pathForLocale('/investir/maroc', 'en'), '/invest/morocco');
  assert.equal(pathForLocale('/invest/tangier', 'fr'), '/investir/tanger');
});

test('language switch maps fee, compare, and buyer aliases', () => {
  assert.equal(pathForLocale('/frais/frais-notaire-maroc', 'en'), '/costs/morocco-notary-buying-fees');
  assert.equal(pathForLocale('/compare/morocco-vs-dubai', 'fr'), '/comparer/maroc-vs-dubai');
  assert.equal(pathForLocale('/profils/mre', 'en'), '/buyers/moroccan-diaspora-mre');
  assert.equal(pathForLocale('/marche/casablanca/anfa-prestige', 'ar'), '/marche/casablanca/anfa-prestige');
});
