import assert from 'node:assert/strict';
import test from 'node:test';
import { readVisitorIntent, writeVisitorIntent, VISITOR_INTENT_KEY } from './visitor-intent';

test('visitor intent round-trips budget and zones', () => {
  const store = new Map<string, string>();
  const localStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    }
  };
  Object.defineProperty(globalThis, 'window', {
    value: {
      localStorage,
      dispatchEvent: () => true
    },
    configurable: true
  });

  writeVisitorIntent({ budget: 4_250_000, currency: 'MAD', maZone: 'anfa-prestige', aeZone: 'jvc', zone: 'anfa-prestige' });
  const saved = readVisitorIntent();
  assert.equal(saved?.budget, 4_250_000);
  assert.equal(saved?.maZone, 'anfa-prestige');
  assert.equal(saved?.aeZone, 'jvc');
  assert.equal(store.get(VISITOR_INTENT_KEY)?.includes('jvc'), true);
});
