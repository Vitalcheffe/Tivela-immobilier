import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatMemoMoney } from './calc.ts';
import { FALLBACK_RATES } from '../../lib/constants.ts';

test('memo compact money stays stable across server and browser ICU', () => {
  assert.equal(formatMemoMoney(2_700_000, 'MAD', 'MAD', 'en', FALLBACK_RATES), '2.7M MAD');
  assert.equal(formatMemoMoney(2_700_000, 'MAD', 'MAD', 'fr', FALLBACK_RATES), '2,7 M MAD');
  assert.match(formatMemoMoney(2_700_000, 'MAD', 'MAD', 'ar', FALLBACK_RATES), /^2,7 مليون MAD$/);
  assert.equal(formatMemoMoney(21_400, 'MAD', 'MAD', 'en', FALLBACK_RATES), '21,400 MAD');
});
