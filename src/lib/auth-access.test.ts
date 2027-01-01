import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  dashboardPathForRole,
  isWorkspacePath,
  roleMayAccessPath,
  safeInternalPath,
  stripLocale
} from './auth-access.ts';

test('each role lands on its own dashboard', () => {
  assert.equal(dashboardPathForRole('buyer'), '/workspace/acheteur');
  assert.equal(dashboardPathForRole('seller'), '/workspace/proprietaire');
  assert.equal(dashboardPathForRole('agent'), '/workspace/agent');
  assert.equal(dashboardPathForRole('agency_owner'), '/workspace/agence');
  assert.equal(dashboardPathForRole('agency_member'), '/workspace/agence');
  assert.equal(dashboardPathForRole('developer'), '/workspace/promoteur');
  assert.equal(dashboardPathForRole('admin'), '/admin');
});

test('workspace RBAC blocks cross-role dashboards', () => {
  assert.equal(roleMayAccessPath('buyer', '/fr/workspace/acheteur'), true);
  assert.equal(roleMayAccessPath('buyer', '/fr/workspace/investisseur'), true);
  assert.equal(roleMayAccessPath('seller', '/fr/workspace/investisseur'), false);
  assert.equal(roleMayAccessPath('buyer', '/fr/workspace/agence'), false);
  assert.equal(roleMayAccessPath('seller', '/en/workspace/proprietaire'), true);
  assert.equal(roleMayAccessPath('agent', '/ar/workspace/agent'), true);
  assert.equal(roleMayAccessPath('developer', '/fr/workspace/promoteur'), true);
  assert.equal(roleMayAccessPath('agency_member', '/fr/workspace/agence'), true);
  assert.equal(roleMayAccessPath('admin', '/fr/workspace/agence'), true);
  assert.equal(isWorkspacePath('/fr/workspace/acheteur'), true);
  assert.equal(stripLocale('/ar/login').path, '/login');
});

test('open redirects are rejected', () => {
  assert.equal(safeInternalPath('/fr/workspace/acheteur', '/fr/login'), '/fr/workspace/acheteur');
  assert.equal(safeInternalPath('https://evil.example', '/fr/login'), '/fr/login');
  assert.equal(safeInternalPath('//evil.example', '/fr/login'), '/fr/login');
});
