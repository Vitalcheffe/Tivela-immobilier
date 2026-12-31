import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildPaymentRows } from './payments.ts';

test('payment rows follow the plan percentages and the lot price', async () => {
  const rows = buildPaymentRows(
    [
      { pct: 20, label_fr: 'Réservation', label_en: 'Booking' },
      { pct: 60, label_fr: 'Construction', label_en: 'Construction' },
      { pct: 20, label_fr: 'Livraison', label_en: 'Delivery' }
    ],
    1_200_000,
    'B3-02',
    'MAD',
    'proj-1',
    'res-1'
  );
  assert.equal(rows.length, 3);
  assert.deepEqual(
    rows.map((row) => row.amount),
    [240000, 720000, 240000],
    'montants = prix × pct'
  );
  assert.equal(rows[0].label, 'Réservation', 'libellé FR en priorité');
  assert.equal(rows[1].step_index, 1);
  assert.equal(rows[2].lot_code, 'B3-02');
  assert.equal(rows[2].reservation_id, 'res-1');
  const total = rows.reduce((sum, row) => sum + row.amount, 0);
  assert.equal(total, 1_200_000, 'le plan couvre exactement le prix');
});

test('payment rows tolerate an incomplete plan without inventing money', async () => {
  const rows = buildPaymentRows([{ pct: 0 }, { pct: 40 }], 500000, 'A1-01', 'AED', 'p', 'r');
  assert.equal(rows[0].amount, 0);
  assert.equal(rows[0].label, 'Étape 1', 'libellé de repli');
  assert.equal(rows[1].amount, 200000);
  const empty = buildPaymentRows([], 500000, 'A1-01', 'AED', 'p', 'r');
  assert.deepEqual(empty, [], 'plan vide → aucune ligne inventée');
  const bad = buildPaymentRows([{ pct: -10 }, { pct: 200 }], 500000, 'A1-01', 'AED', 'p', 'r');
  assert.equal(bad[0].amount, -50000, 'les valeurs brutes passent telles quelles : pas de correction silencieuse');
  assert.equal(bad[1].amount, 1000000);
});
