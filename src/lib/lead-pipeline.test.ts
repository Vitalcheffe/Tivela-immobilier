import assert from 'node:assert/strict';
import { test } from 'node:test';
import { computeLeadKpis, dailyBuckets, isLeadStatus, kanbanColumn } from './lead-pipeline.ts';

test('kanban maps legacy statuses onto the six columns', () => {
  assert.equal(kanbanColumn('new'), 'new');
  assert.equal(kanbanColumn('qualified'), 'contacted');
  assert.equal(kanbanColumn('visit'), 'visit');
  assert.equal(kanbanColumn('offer'), 'offer');
  assert.equal(kanbanColumn('closed'), 'won');
  assert.equal(kanbanColumn('won'), 'won');
  assert.equal(kanbanColumn('lost'), 'lost');
  assert.equal(isLeadStatus('offer'), true);
  assert.equal(isLeadStatus('demo'), false);
});

test('lead KPIs expose response, SLA and conversion from real rows', () => {
  const created = new Date(Date.now() - 2 * 3_600_000).toISOString();
  const touched = new Date(Date.now() - 1 * 3_600_000).toISOString();
  const kpis = computeLeadKpis([
    { status: 'new', created_at: created, first_touched_at: null },
    { status: 'contacted', created_at: created, first_touched_at: touched },
    { status: 'won', created_at: created, first_touched_at: touched }
  ]);
  assert.equal(kpis.leads, 3);
  assert.equal(kpis.contacted, 2);
  assert.equal(kpis.won, 1);
  assert.equal(kpis.responseRate, 66.7);
  assert.equal(kpis.conversion, 33.3);
  assert.ok((kpis.slaHours ?? 0) > 0);
});

test('daily buckets count only rows inside the period', () => {
  const today = new Date().toISOString();
  const buckets = dailyBuckets([{ created_at: today }, { created_at: today }], '7d');
  assert.equal(buckets.length, 7);
  assert.equal(buckets.reduce((sum, bucket) => sum + bucket.count, 0), 2);
});
