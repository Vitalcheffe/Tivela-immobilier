import assert from 'node:assert/strict';
import { test } from 'node:test';
import { contactInterest, digitsOnly, isContactSubject } from './contact.ts';

test('contact subjects stay limited to the public form', () => {
  assert.equal(isContactSubject('buy'), true);
  assert.equal(isContactSubject('press'), true);
  assert.equal(isContactSubject('admin'), false);
});

test('contact interest keeps the subject and stays within the lead limit', () => {
  assert.equal(contactInterest('sell', '  Villa à Rabat  '), 'Vendre — Villa à Rabat');
  assert.equal(contactInterest('buy', '   '), 'Acheter');
  assert.equal(contactInterest('press', 'x'.repeat(700)).length, 600);
});

test('whatsapp digits drop spaces and punctuation', () => {
  assert.equal(digitsOnly('+212 6 00 00 00 00'), '212600000000');
});
