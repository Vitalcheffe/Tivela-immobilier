import assert from 'node:assert/strict';
import { test } from 'node:test';
import { rateLimited, rateLimitedDurable, resetRateLimitBuckets } from './rate-limit.ts';

test('rate limit blocks after the configured budget', () => {
  resetRateLimitBuckets();
  assert.equal(rateLimited('admin-login:1', 2, 60_000), false);
  assert.equal(rateLimited('admin-login:1', 2, 60_000), false);
  assert.equal(rateLimited('admin-login:1', 2, 60_000), true);
  assert.equal(rateLimited('admin-login:2', 2, 60_000), false);
});

test('durable rate limit falls back to memory without Supabase', async () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  resetRateLimitBuckets();
  assert.equal(await rateLimitedDurable('chat:fallback', 1, 60_000), false);
  assert.equal(await rateLimitedDurable('chat:fallback', 1, 60_000), true);
  if (url === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  else process.env.NEXT_PUBLIC_SUPABASE_URL = url;
  if (key === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  else process.env.SUPABASE_SERVICE_ROLE_KEY = key;
});
