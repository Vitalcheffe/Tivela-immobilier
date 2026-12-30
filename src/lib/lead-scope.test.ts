import assert from 'node:assert/strict';
import { test } from 'node:test';
import { leadScopeForActor, leadVisibleToScope } from './lead-scope.ts';

test('admin sees every lead, agency only assigned rows', () => {
  const admin = leadScopeForActor({ userId: 'admin-session', role: 'admin', agencyId: null });
  const agency = leadScopeForActor({ userId: 'u1', role: 'agency_owner', agencyId: 'ag-1' });
  const orphanAgency = leadScopeForActor({ userId: 'u2', role: 'agency_member', agencyId: null });
  const agent = leadScopeForActor({ userId: 'agent-1', role: 'agent', agencyId: null });

  assert.equal(admin.kind, 'all');
  assert.equal(agency.kind, 'agency');
  assert.equal(orphanAgency.kind, 'none');
  assert.equal(agent.kind, 'user');

  const assigned = { assigned_agency_id: 'ag-1', assigned_user_id: null };
  const other = { assigned_agency_id: 'ag-2', assigned_user_id: null };
  const mine = { assigned_agency_id: null, assigned_user_id: 'agent-1' };
  assert.equal(leadVisibleToScope(assigned, agency), true);
  assert.equal(leadVisibleToScope(other, agency), false);
  assert.equal(leadVisibleToScope(mine, agent), true);
  assert.equal(leadVisibleToScope(assigned, agent), false);
});
