import assert from 'node:assert/strict';
import { test } from 'node:test';
import { whatsappChannelEnabled } from './flag.ts';

test('whatsapp channel stays off without flag and keys', () => {
  const previous = process.env.WHATSAPP_CHANNEL_ENABLED;
  delete process.env.WHATSAPP_CHANNEL_ENABLED;
  assert.equal(whatsappChannelEnabled(), false);
  if (previous === undefined) delete process.env.WHATSAPP_CHANNEL_ENABLED;
  else process.env.WHATSAPP_CHANNEL_ENABLED = previous;
});
