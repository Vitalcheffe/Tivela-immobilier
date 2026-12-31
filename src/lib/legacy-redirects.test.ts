import assert from 'node:assert/strict';
import { test } from 'node:test';
import { legacyRedirectPath } from './legacy-redirects.ts';

test('legacy tourism URLs redirect and keep an explicit locale', () => {
  assert.equal(legacyRedirectPath('/dakhla'), '/fr/marche');
  assert.equal(legacyRedirectPath('/fr/dakhla'), '/fr/marche');
  assert.equal(legacyRedirectPath('/en/dakhla'), '/en/marche');
  assert.equal(legacyRedirectPath('/about'), '/fr/brand');
  assert.equal(legacyRedirectPath('/ar/about'), '/ar/brand');
  assert.equal(legacyRedirectPath('/faq'), '/fr');
  assert.equal(legacyRedirectPath('/fr/stories/the-white-dune'), '/fr');
  assert.equal(legacyRedirectPath('/stories/oyster-road'), '/fr');
  assert.equal(legacyRedirectPath('/fr/marche'), null);
});

test('the short /neuf URL lands on the new-build catalogue in the same locale', () => {
  assert.equal(legacyRedirectPath('/neuf'), '/fr/programmes');
  assert.equal(legacyRedirectPath('/fr/neuf'), '/fr/programmes');
  assert.equal(legacyRedirectPath('/ar/neuf'), '/ar/programmes');
  assert.equal(legacyRedirectPath('/en/neuf/dubai-marina'), '/en/programmes');
  assert.equal(legacyRedirectPath('/fr/programmes'), null);
});
