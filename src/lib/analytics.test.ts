import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isAnalyticsEvent, sessionHash } from './analytics.ts';

test('only first-party event names are accepted', () => {
  assert.equal(isAnalyticsEvent('listing_view'), true);
  assert.equal(isAnalyticsEvent('whatsapp_click'), true);
  assert.equal(isAnalyticsEvent('pixel'), false);
});

test('session hash is stable and does not echo the raw IP', () => {
  const a = sessionHash({ ip: '203.0.113.10', ua: 'Mozilla/5.0' });
  const b = sessionHash({ ip: '203.0.113.10', ua: 'Mozilla/5.0' });
  assert.equal(a, b);
  assert.equal(a.includes('203.0.113.10'), false);
  assert.equal(a.length, 24);
});
