import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sanitizeSignupRole } from './signup-role.ts';

test('signup role never becomes admin', () => {
  assert.equal(sanitizeSignupRole('agency_owner'), 'agency_owner');
  assert.equal(sanitizeSignupRole('admin'), 'buyer');
  assert.equal(sanitizeSignupRole('nope'), 'buyer');
});
