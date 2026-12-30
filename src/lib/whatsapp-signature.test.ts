import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { test } from 'node:test';
import { verifyWhatsAppSignature } from './whatsapp-signature.ts';

test('whatsapp signature is mandatory and must match', () => {
  const raw = '{"ok":true}';
  const secret = 'app-secret';
  const digest = createHmac('sha256', secret).update(raw, 'utf8').digest('hex');
  assert.equal(verifyWhatsAppSignature(raw, `sha256=${digest}`, secret), true);
  assert.equal(verifyWhatsAppSignature(raw, `sha256=${digest}`, undefined), false);
  assert.equal(verifyWhatsAppSignature(raw, null, secret), false);
  assert.equal(verifyWhatsAppSignature(raw, 'sha256=deadbeef', secret), false);
});
