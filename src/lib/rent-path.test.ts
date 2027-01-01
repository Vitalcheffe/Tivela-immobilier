import assert from 'node:assert/strict';
import { test } from 'node:test';
import { RENT_STOCK_PATH_OPEN, rentStockPathOpen } from './rent-path.ts';
import { CONTACT_SUBJECTS, isContactSubject } from './contact.ts';

test('rent catalogue stays closed until a public rent stock path exists', () => {
  assert.equal(RENT_STOCK_PATH_OPEN, false);
  assert.equal(rentStockPathOpen(), false);
});

test('contact form does not offer Louer while rent stock is closed', () => {
  assert.equal(isContactSubject('rent'), false);
  assert.equal((CONTACT_SUBJECTS as readonly string[]).includes('rent'), false);
  assert.equal(isContactSubject('buy'), true);
});
