import assert from 'node:assert/strict';
import { test } from 'node:test';
import { contactInterest, digitsOnly, isContactSubject, whatsappDigits } from './contact.ts';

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

test('whatsapp links always carry the country code', () => {
  assert.equal(whatsappDigits('0684440682'), '212684440682');
  assert.equal(whatsappDigits('06 84 44 06 82'), '212684440682');
  assert.equal(whatsappDigits('+212 6 84 44 06 82'), '212684440682');
  assert.equal(whatsappDigits('00212684440682'), '212684440682');
  assert.equal(whatsappDigits('212684440682'), '212684440682');
  assert.equal(whatsappDigits('501234567'), '971501234567');
  assert.equal(whatsappDigits('+33 6 12 34 56 78'), '33612345678');
  assert.equal(whatsappDigits(''), '');
});
