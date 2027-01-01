import assert from 'node:assert/strict';
import { test } from 'node:test';
import { computeNotaryFees, computeUaeFees } from '../../components/simulator/calc.ts';
import {
  headlineAcquisitionRatePct,
  moroccoAcquisitionQuote,
  uaeAcquisitionQuote
} from './schedule.ts';

test('Morocco headline fee matches the notary schedule at 1,000,000 MAD', () => {
  const quote = moroccoAcquisitionQuote(1_000_000);
  const notary = computeNotaryFees(1_000_000);
  assert.equal(quote.totalFees, notary.totalFees);
  assert.equal(quote.effectiveRatePct, Math.round(notary.effectiveRate * 1000) / 10);
  assert.ok(quote.effectiveRatePct > 6 && quote.effectiveRatePct < 8);
});

test('Dubai and Abu Dhabi quotes reuse the simulator transfer schedule', () => {
  const dubai = uaeAcquisitionQuote('dubai', 1_000_000);
  const abu = uaeAcquisitionQuote('abu-dhabi', 1_000_000);
  assert.equal(dubai.totalFees, computeUaeFees('dubai', 1_000_000).totalFees);
  assert.equal(abu.totalFees, computeUaeFees('abudhabi', 1_000_000).totalFees);
  assert.ok(dubai.effectiveRatePct > abu.effectiveRatePct);
  assert.equal(abu.lines.some((line) => /DLD/i.test(line.label.en)), false);
});

test('unsourced emirates do not inherit the Dubai receipt', () => {
  const uaq = uaeAcquisitionQuote('umm-al-quwain', 1_000_000);
  const fujairah = uaeAcquisitionQuote('fujairah', 1_000_000);
  assert.equal(uaq.lines.length, 0);
  assert.equal(fujairah.lines.length, 0);
  assert.equal(uaq.totalFees, 0);
});

test('headline rates stay aligned across zone, memo and map consumers', () => {
  assert.equal(headlineAcquisitionRatePct('MA', 'casablanca'), moroccoAcquisitionQuote(1_000_000).headlineRatePct);
  assert.equal(headlineAcquisitionRatePct('AE', 'dubai'), uaeAcquisitionQuote('dubai', 1_000_000).headlineRatePct);
});
