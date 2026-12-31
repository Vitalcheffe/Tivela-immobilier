import assert from 'node:assert/strict';
import { test } from 'node:test';
import { deterministicLeadInsight } from './band.ts';

test('deterministic insight returns a band and a suggested reply', () => {
  const insight = deterministicLeadInsight({
    budget: 8_000_000,
    currency: 'MAD',
    timeline: 'immediate',
    hasContact: true,
    hasPropertyInterest: true,
    cityMatch: true,
    messageCount: 3,
    profile: 'investor'
  });
  assert.equal(insight.band, 'hot');
  assert.ok(insight.reason.length > 8);
  assert.ok(insight.suggestedReply.length > 8);
});
