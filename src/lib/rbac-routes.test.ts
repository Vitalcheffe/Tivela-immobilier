import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hasPermission, type TivelaRole } from './rbac.ts';
import { leadScopeForActor } from './lead-scope.ts';

const MATRIX: { role: TivelaRole; permission: Parameters<typeof hasPermission>[1]; allowed: boolean }[] = [
  { role: 'buyer', permission: 'team.manage', allowed: false },
  { role: 'buyer', permission: 'developer.projects.manage', allowed: false },
  { role: 'seller', permission: 'mandate.manage', allowed: true },
  { role: 'agent', permission: 'pitch.submit', allowed: true },
  { role: 'agent', permission: 'team.manage', allowed: false },
  { role: 'agency_owner', permission: 'team.manage', allowed: true },
  { role: 'agency_member', permission: 'team.view', allowed: true },
  { role: 'agency_member', permission: 'team.manage', allowed: false },
  { role: 'developer', permission: 'developer.projects.manage', allowed: true },
  { role: 'developer', permission: 'pitch.submit', allowed: false },
  { role: 'admin', permission: 'admin.console', allowed: true }
];

test('RBAC permission matrix matches route expectations', () => {
  for (const row of MATRIX) {
    assert.equal(hasPermission(row.role, row.permission), row.allowed, `${row.role} ${row.permission}`);
  }
});

test('lead APIs stay scoped by role', () => {
  assert.equal(leadScopeForActor({ userId: 'a', role: 'buyer', agencyId: null }).kind, 'none');
  assert.equal(leadScopeForActor({ userId: 'a', role: 'seller', agencyId: null }).kind, 'none');
  assert.equal(leadScopeForActor({ userId: 'a', role: 'developer', agencyId: null }).kind, 'none');
  assert.equal(leadScopeForActor({ userId: 'a', role: 'agent', agencyId: null }).kind, 'user');
  assert.equal(leadScopeForActor({ userId: 'a', role: 'agency_owner', agencyId: 'ag' }).kind, 'agency');
  assert.equal(leadScopeForActor({ userId: 'admin', role: 'admin', agencyId: null }).kind, 'all');
});
