import assert from 'node:assert/strict';
import { test } from 'node:test';
import { emirateReceipt } from './emirates.ts';

test('Abu Dhabi receipt uses ADM 2 percent and never DLD', () => {
  const receipt = emirateReceipt('abu-dhabi', 1_000_000);
  assert.ok(receipt);
  assert.equal(receipt?.fees, 20_000);
  assert.equal(receipt?.lines.some((line) => /DLD|Dubai/i.test(line.label.en)), false);
});

test('Sharjah, Ajman and Ras Al Khaimah receipts use their own sourced lines', () => {
  assert.equal(emirateReceipt('sharjah', 1_000_000)?.fees, 40_500);
  assert.equal(emirateReceipt('ajman', 1_000_000)?.fees, 30_350);
  assert.equal(emirateReceipt('ras-al-khaimah', 1_000_000)?.fees, 20_400);
});

test('Umm Al Quwain and Fujairah hide the receipt until a schedule is sourced', () => {
  assert.equal(emirateReceipt('umm-al-quwain', 1_000_000), null);
  assert.equal(emirateReceipt('fujairah', 1_000_000), null);
});
