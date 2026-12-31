import assert from 'node:assert/strict';
import { test } from 'node:test';
import { computeAgentStats, type AgentStatLead } from './agent-stats.ts';

const H = 3_600_000;

function lead(overrides: Partial<AgentStatLead> & { assigned_user_id: string }): AgentStatLead {
  return {
    status: 'new',
    created_at: new Date(Date.now() - 48 * H).toISOString(),
    first_touched_at: null,
    ...overrides
  };
}

test('per-agent stats aggregate load, responsiveness and conversion', () => {
  const stats = computeAgentStats([
    lead({ assigned_user_id: 'a', status: 'contacted', first_touched_at: new Date(Date.now() - 44 * H).toISOString() }),
    lead({ assigned_user_id: 'a', status: 'won', first_touched_at: new Date(Date.now() - 40 * H).toISOString() }),
    lead({ assigned_user_id: 'a', status: 'won' }),
    lead({ assigned_user_id: 'a', status: 'lost' }),
    lead({ assigned_user_id: 'b', status: 'new' })
  ]);
  const a = stats.get('a');
  assert.ok(a);
  assert.equal(a.totalLeads, 4);
  assert.equal(a.openLeads, 1, 'contacted est ouvert');
  assert.equal(a.wonLeads, 2);
  assert.equal(a.conversionPct, 50);
  // réponses : 4 h et 8 h → médiane 6 h
  assert.equal(a.medianResponseHours, 6);
  assert.equal(a.overdueCount, 0, 'tous touchés');
  const b = stats.get('b');
  assert.ok(b);
  assert.equal(b.totalLeads, 1);
  assert.equal(b.medianResponseHours, null, 'jamais touché');
  assert.equal(b.overdueCount, 1, 'lead de 48 h sans réponse = SLA dépassé');
  assert.equal(b.conversionPct, 0);
});

test('empty roster and unassigned leads', () => {
  assert.equal(computeAgentStats([]).size, 0);
  const stats = computeAgentStats([lead({ assigned_user_id: '' })]);
  assert.ok(stats.has(''), 'les leads non assignés forment une ligne vide (visibles en agence)');
  const unassigned = stats.get('');
  assert.equal(unassigned?.openLeads, 1);
});
