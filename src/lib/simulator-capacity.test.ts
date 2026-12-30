import assert from 'node:assert/strict';
import { test } from 'node:test';
import { computeBorrowingCapacity, computeMortgage, computeNotaryFees, computeUaeFees } from '../components/simulator/calc.ts';

test('borrowing capacity uses the 33 percent debt ratio', () => {
  const capacity = computeBorrowingCapacity(30_000, 4.75, 20, 20);
  assert.equal(Math.round(capacity.monthlyCapacity), 9900);
  assert.ok(capacity.maxLoan > 1_000_000);
  assert.ok(capacity.maxPrice > capacity.maxLoan);
});

test('morocco mortgage includes a positive monthly payment', () => {
  const mortgage = computeMortgage(2_500_000, 20, 4.75, 20);
  assert.ok(mortgage.monthly > 0);
  const fees = computeNotaryFees(2_500_000);
  assert.ok(fees.registration > 0);
  assert.ok(fees.conservation > 0);
});

test('dubai acquisition applies the 4 percent DLD transfer fee', () => {
  const fees = computeUaeFees('dubai', 2_000_000);
  assert.equal(fees.transferFee, 80_000);
});
