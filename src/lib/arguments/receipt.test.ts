import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { dubaiReceipt, moroccoReceipt, sourceLooksGeneric } from './receipt';

describe('acquisition receipts', () => {
  it('adds official Morocco registration and land-registry lines to the price', () => {
    const receipt = moroccoReceipt(2_000_000);
    const registration = receipt.lines.find((line) => line.id === 'registration');
    const conservation = receipt.lines.find((line) => line.id === 'conservation');
    assert.equal(registration?.amount, 80_000);
    assert.equal(conservation?.amount, 30_100);
    assert.equal(receipt.total, receipt.price + receipt.fees);
    assert.ok(receipt.fees > 110_000);
  });

  it('keeps Dubai transfer at 4 percent and adds the title deed', () => {
    const receipt = dubaiReceipt(1_000_000);
    assert.equal(receipt.lines.find((line) => line.id === 'transfer')?.amount, 40_000);
    assert.equal(receipt.lines.find((line) => line.id === 'title')?.amount, 250);
    assert.equal(receipt.lines.find((line) => line.id === 'trustee')?.amount, 4_200);
    assert.equal(receipt.goldenVisaGap, 1_000_000);
  });

  it('treats the current shared zone label as a generic source', () => {
    assert.equal(sourceLooksGeneric('BAM-ANCFCC IPAI / DLD — agrégats anonymisés'), true);
    assert.equal(sourceLooksGeneric('DLD community median, Q3 2026'), false);
  });
});
