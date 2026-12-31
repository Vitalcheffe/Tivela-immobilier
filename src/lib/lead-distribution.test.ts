import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pickLeastLoadedAgent, type AssignCandidate } from './lead-distribution.ts';

const agent = (userId: string, createdAt = '2026-01-01T00:00:00Z'): AssignCandidate => ({
  userId,
  seatRole: 'agent',
  active: true,
  createdAt
});

test('least loaded active agent wins', () => {
  const pick = pickLeastLoadedAgent(
    [agent('a'), agent('b'), agent('c')],
    { openByUser: new Map([['a', 5], ['b', 1], ['c', 3]]), overdueByUser: new Map() }
  );
  assert.equal(pick, 'b');
});

test('overdue leads weigh more than raw load', () => {
  const pick = pickLeastLoadedAgent(
    [agent('a'), agent('b')],
    { openByUser: new Map([['a', 1], ['b', 4]]), overdueByUser: new Map([['a', 1]]) }
  );
  // a : 1×100 + 1×10000 = 10100 ; b : 400 → b gagne malgré plus de leads
  assert.equal(pick, 'b');
});

test('tie broken by oldest seat', () => {
  const pick = pickLeastLoadedAgent(
    [agent('new', '2026-06-01T00:00:00Z'), agent('old', '2026-01-01T00:00:00Z')],
    { openByUser: new Map(), overdueByUser: new Map() }
  );
  assert.equal(pick, 'old');
});

test('non-agents and inactive seats are skipped, empty roster returns null', () => {
  const pick = pickLeastLoadedAgent(
    [
      { userId: 'owner', seatRole: 'owner', active: true, createdAt: '2026-01-01T00:00:00Z' },
      { userId: 'manager', seatRole: 'manager', active: true, createdAt: '2026-01-01T00:00:00Z' },
      { userId: 'invited', seatRole: 'agent', active: false, createdAt: '2026-01-01T00:00:00Z' }
    ],
    { openByUser: new Map(), overdueByUser: new Map() }
  );
  assert.equal(pick, null);
  assert.equal(pickLeastLoadedAgent([], { openByUser: new Map(), overdueByUser: new Map() }), null);
});
