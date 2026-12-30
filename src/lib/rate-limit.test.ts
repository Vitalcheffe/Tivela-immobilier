import assert from 'node:assert/strict';
import { test } from 'node:test';
import { rateLimited, resetRateLimitBuckets } from './rate-limit.ts';

test('rate limit blocks after the configured budget', () => {
  resetRateLimitBuckets();
  assert.equal(rateLimited('admin-login:1', 2, 60_000), false);
  assert.equal(rateLimited('admin-login:1', 2, 60_000), false);
  assert.equal(rateLimited('admin-login:1', 2, 60_000), true);
  assert.equal(rateLimited('admin-login:2', 2, 60_000), false);
});
