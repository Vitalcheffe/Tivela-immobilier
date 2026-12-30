import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isPendingSuperAdminEmail, staffHasPermission } from './admin-permissions.ts';

test('super admin has every permission, custom role is limited', () => {
  const owner = { isSuperAdmin: true, permissions: [], status: 'active' };
  const leadsOnly = { isSuperAdmin: false, permissions: ['leads.manage'], status: 'active' };
  const suspended = { isSuperAdmin: true, permissions: [], status: 'suspended' };

  assert.equal(staffHasPermission(owner, 'staff.manage'), true);
  assert.equal(staffHasPermission(owner, 'billing.manage'), true);
  assert.equal(staffHasPermission(leadsOnly, 'leads.manage'), true);
  assert.equal(staffHasPermission(leadsOnly, 'users.manage'), false);
  assert.equal(staffHasPermission(suspended, 'leads.manage'), false);
  assert.equal(staffHasPermission(null, 'analytics.view'), false);
});

test('a narrow staff role does not imply marketplace admin', () => {
  const analyst = { isSuperAdmin: false, permissions: ['analytics.view'], status: 'active' };
  assert.equal(staffHasPermission(analyst, 'analytics.view'), true);
  assert.equal(staffHasPermission(analyst, 'leads.manage'), false);
  assert.equal(staffHasPermission(analyst, 'users.manage'), false);
});

test('owner email is recognized case-insensitively', () => {
  assert.equal(isPendingSuperAdminEmail('Amine@Tivela.ma'), true);
  assert.equal(isPendingSuperAdminEmail('other@tivela.ma'), false);
});
