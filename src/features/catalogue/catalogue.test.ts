import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isCatalogueFixtureEnabled } from './fixture-flag';
import { buildLotGrid, vsMedianPct } from './lot-grid';
import { parseLotsCsv } from './csv-lots';
import { paymentLines, paymentPlanTotalPct } from './payment-math';
import { formatNumber } from '../../lib/currency';
import { orientationDegrees, sunAzimuth } from './sun-path';
import { buildSchedulePdf } from './pdf-schedule';
import { tourEmbedUrl } from '../offplan-immersive/tours';
import type { ProgrammeLot } from '../offplan-immersive/types';

describe('catalogue fixture flag', () => {
  it('stays off in Vercel production even if the flag is set', () => {
    const env = process.env as Record<string, string | undefined>;
    const previousFlag = env.TIVELA_CATALOGUE_FIXTURE;
    const previousVercel = env.VERCEL_ENV;
    env.TIVELA_CATALOGUE_FIXTURE = '1';
    env.VERCEL_ENV = 'production';
    assert.equal(isCatalogueFixtureEnabled(), false);
    env.VERCEL_ENV = 'preview';
    assert.equal(isCatalogueFixtureEnabled(), true);
    env.TIVELA_CATALOGUE_FIXTURE = previousFlag;
    env.VERCEL_ENV = previousVercel;
  });
});

describe('lot grid', () => {
  it('builds a floor by stack matrix', () => {
    const lots: ProgrammeLot[] = [
      { id: '1', project_id: 'p', code: 'A-101', status: 'disponible', surface: 80, price: 2_000_000, currency: 'MAD', bedrooms: 2, orientation: 'Sud', floor_label: '1', plan_image_url: null, typology: 'T2', stack: '01' },
      { id: '2', project_id: 'p', code: 'A-201', status: 'vendu', surface: 80, price: 2_200_000, currency: 'MAD', bedrooms: 2, orientation: 'Sud', floor_label: '2', plan_image_url: null, typology: 'T2', stack: '01' }
    ];
    const grid = buildLotGrid(lots);
    assert.deepEqual(grid.floors, ['2', '1']);
    assert.deepEqual(grid.stacks, ['01']);
    assert.equal(grid.cells.length, 2);
    assert.equal(vsMedianPct(25000, 20000), 25);
  });
});

describe('lots csv', () => {
  it('parses inventory rows', () => {
    const parsed = parseLotsCsv('code,status,surface,price,bedrooms,orientation,floor,stack,view,typology\nA-101,disponible,86,2450000,2,Sud,1,01,Jardin,T2\n');
    assert.equal(parsed.rows.length, 1);
    assert.equal(parsed.rows[0]?.code, 'A-101');
    assert.equal(parsed.rows[0]?.stack, '01');
  });
});

describe('payment math', () => {
  it('splits a 100 pct plan', () => {
    const plan = [
      { label_fr: 'Acompte', label_en: 'Deposit', label_ar: 'عربون', pct: 20 },
      { label_fr: 'Livraison', label_en: 'Handover', label_ar: 'تسليم', pct: 80 }
    ];
    assert.equal(paymentPlanTotalPct(plan), 100);
    assert.equal(paymentLines(plan, 1_000_000, 'fr')[0]?.amount, 200000);
  });

  it('formats the ticket locale-aware while keeping the numeric value', () => {
    assert.equal(formatNumber(2450000, 'fr'), '2 450 000');
    assert.equal(formatNumber(2450000, 'en'), '2,450,000');
    assert.equal(Number('2 450 000'.replace(/[^\d]/g, '')), 2450000);
  });
});

describe('plan orientation and tours', () => {
  it('maps orientations and embeds youtube', () => {
    assert.equal(orientationDegrees('Sud'), 180);
    assert.ok(sunAzimuth(12, 33.5) > 90);
    assert.equal(tourEmbedUrl('https://www.youtube.com/watch?v=abc123'), 'https://www.youtube-nocookie.com/embed/abc123');
    assert.equal(tourEmbedUrl('https://evil.example/embed'), null);
  });

  it('builds a pdf schedule', () => {
    const pdf = buildSchedulePdf(['Tivela', 'Acompte 10%']);
    assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
  });
});
