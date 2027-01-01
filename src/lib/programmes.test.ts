import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { filterProgrammes, paymentPlanSummary, programmeStatusLabel, toOffPlanProgramme } from './programmes';
import type { DeveloperProject } from './types';

const base: DeveloperProject = {
  id: '1',
  developer_user_id: null,
  title: 'Test Programme',
  slug: 'test-programme',
  city: 'Casablanca',
  zone: 'Anfa',
  country: 'MA',
  units_total: 10,
  units_available: 4,
  price_from_mad: 3000000,
  price_from_aed: null,
  delivery_quarter: 'T2 2028',
  status: 'selling',
  created_at: null
};

describe('toOffPlanProgramme', () => {
  it('maps sparse developer_projects rows without inventing a developer name', () => {
    const programme = toOffPlanProgramme(base);
    assert.equal(programme.title.fr, 'Test Programme');
    assert.equal(programme.currency, 'MAD');
    assert.equal(programme.priceFrom, 3000000);
    assert.equal(programme.developerName, '');
    assert.equal(programme.lat, 33.5731);
    assert.equal(programme.gallery.length, 1);
  });

  it('keeps rich optional fields when present', () => {
    const programme = toOffPlanProgramme({
      ...base,
      developer_name: 'Maison Test',
      title_en: 'Test Programme EN',
      lat: 33.58,
      lng: -7.64,
      cover_src: '/media/editorial/villa-lumen.jpg',
      payment_plan: [{ label_fr: 'Réservation', label_en: 'Booking', label_ar: 'حجز', pct: 20 }],
      progress_pct: 40,
      is_demo: true
    });
    assert.equal(programme.developerName, 'Maison Test');
    assert.equal(programme.title.en, 'Test Programme EN');
    assert.equal(programme.progressPct, 40);
    assert.equal(programme.isSample, true);
    assert.equal(paymentPlanSummary(programme.paymentPlan, 'en'), '20% Booking');
  });
});

describe('filterProgrammes', () => {
  it('filters by market, query and max price', () => {
    const programmes = [
      toOffPlanProgramme(base),
      toOffPlanProgramme({
        ...base,
        id: '2',
        slug: 'dubai-one',
        title: 'Creek Sample',
        city: 'Dubai',
        country: 'AE',
        price_from_mad: null,
        price_from_aed: 1800000
      })
    ];
    assert.equal(filterProgrammes(programmes, { market: 'AE', city: '', zone: '', developer: '', status: 'all', q: '', maxPrice: 0, sort: 'newest' }).length, 1);
    assert.equal(filterProgrammes(programmes, { market: 'all', city: '', zone: '', developer: '', status: 'all', q: 'creek', maxPrice: 0, sort: 'newest' })[0]?.slug, 'dubai-one');
    assert.equal(filterProgrammes(programmes, { market: 'MA', city: '', zone: '', developer: '', status: 'all', q: '', maxPrice: 2000000, sort: 'newest' }).length, 0);
  });

  it('localizes programme status labels', () => {
    assert.equal(programmeStatusLabel('selling', 'fr'), 'En commercialisation');
    assert.equal(programmeStatusLabel('launching', 'ar'), 'إطلاق');
  });
});
