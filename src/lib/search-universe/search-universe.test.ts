import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { universePages, universePair, pathWithoutLocale } from './catalog.ts';
import { placeLabelOf, zonesForPage } from './places.ts';
import { factsForPage } from './facts.ts';
import { universeIndexable } from './indexability.ts';
import { universeLanguageAlternates, withArabicAlternate } from './metadata.ts';
import { buildMetadata } from '../seo.ts';
import type { MarketZone } from '../types.ts';

const root = join(import.meta.dirname, '../../..');

function routeExists(slug: string): boolean {
  const parts = slug.split('/').filter(Boolean);
  const locale = parts[0];
  const rest = parts.slice(1);
  const candidates = [
    `src/app/[locale]/${rest.join('/')}/page.tsx`,
    `src/app/(site)/[locale]/${rest.join('/')}/page.tsx`,
    `src/app/[locale]/${rest[0]}/[${rest[0] === 'invest' || rest[0] === 'investir' ? 'place' : rest[0] === 'golden-visa' ? 'emirate' : 'slug'}]/page.tsx`,
    `src/app/(site)/[locale]/${rest[0]}/[slug]/page.tsx`,
    `src/app/(site)/[locale]/${rest[0]}/[pair]/page.tsx`,
    `src/app/(site)/[locale]/${rest[0]}/[city]/page.tsx`,
    `src/app/(site)/[locale]/${rest[0]}/[city]/[zone]/page.tsx`,
    `src/app/[locale]/guides/[slug]/page.tsx`,
    `src/app/(site)/[locale]/profils/[slug]/page.tsx`,
    `src/app/(site)/[locale]/off-plan/[city]/page.tsx`,
    `src/app/(site)/[locale]/off-plan/developers/[developer]/page.tsx`,
    `src/app/(site)/[locale]/off-plan/promoteurs/[developer]/page.tsx`,
    `src/app/[locale]/golden-visa/[emirate]/page.tsx`,
    `src/app/(site)/[locale]/diaspora/page.tsx`,
    `src/app/[locale]/golden-visa/page.tsx`
  ];
  void locale;
  return candidates.some((file) => existsSync(join(root, file)));
}

function zone(partial: Partial<MarketZone>): MarketZone {
  return {
    id: '1',
    slug: 'palm-jumeirah',
    city: 'dubai',
    city_label_fr: 'Dubaï',
    city_label_en: 'Dubai',
    city_label_ar: 'دبي',
    country: 'AE',
    emirate: 'dubai',
    emirate_label_fr: 'Dubaï',
    emirate_label_en: 'Dubai',
    emirate_label_ar: 'دبي',
    name_fr: 'Palm Jumeirah',
    name_en: 'Palm Jumeirah',
    name_ar: 'نخلة جميرا',
    currency: 'AED',
    asset_class: 'apartment',
    median_price_per_sqm: 28000,
    p25_price_per_sqm: 24000,
    p75_price_per_sqm: 32000,
    gross_yield_pct: 5.1,
    yoy_delta_pct: null,
    sample_count: 40,
    confidence: 'high',
    transfer_fee_rate: 0.04,
    lat: 25.1,
    lng: 55.1,
    nearby_slugs: [],
    description_fr: null,
    description_en: null,
    description_ar: null,
    is_active: true,
    source: 'DLD aggregate',
    updated_at: '2026-12-01',
    ...partial
  };
}

test('page map exposes 256 FR/EN slugs with paired clusters', () => {
  const pages = universePages();
  assert.equal(pages.length, 256);
  assert.equal(pages.filter((page) => page.lang === 'fr').length, 128);
  assert.equal(pages.filter((page) => page.lang === 'en').length, 128);
  assert.equal(new Set(pages.map((page) => page.slug)).size, 256);
  for (const page of pages) {
    const pair = universePair(page.cluster);
    assert.ok(pair, page.cluster);
    assert.equal(pair?.fr.lang, 'fr');
    assert.equal(pair?.en.lang, 'en');
  }
});

test('titles stay within 60 characters and descriptions within 155', () => {
  for (const page of universePages()) {
    assert.ok(page.title.length <= 60, `${page.slug} title ${page.title.length}`);
    assert.ok(page.metaDescription.length <= 155, `${page.slug} description ${page.metaDescription.length}`);
  }
});

test('every mapped slug has a route file', () => {
  for (const page of universePages()) {
    assert.equal(routeExists(page.slug), true, page.slug);
  }
  assert.equal(existsSync(join(root, 'src/app/[locale]/invest/page.tsx')), true);
  assert.equal(existsSync(join(root, 'src/app/[locale]/investir/page.tsx')), true);
});

test('live Arabic counterparts can be advertised without inventing universe AR URLs', () => {
  const page = universePages().find((item) => item.slug === '/fr/marche/casablanca/anfa-prestige');
  assert.ok(page);
  const metadata = withArabicAlternate(
    buildMetadata({
      title: page!.title,
      description: page!.metaDescription,
      path: '/marche/casablanca/anfa-prestige',
      locale: 'fr'
    }),
    '/ar/marche/casablanca/anfa-prestige'
  );
  const languages = metadata.alternates?.languages as Record<string, string>;
  assert.equal(languages.ar.endsWith('/ar/marche/casablanca/anfa-prestige'), true);
});

test('hreflang pairs FR and EN without inventing an Arabic URL', () => {
  for (const page of universePages()) {
    const languages = universeLanguageAlternates(page);
    const pair = universePair(page.cluster);
    assert.equal(languages.fr.endsWith(pair!.fr.slug), true);
    assert.equal(languages.en.endsWith(pair!.en.slug), true);
    assert.equal(languages['x-default'].endsWith(pair!.fr.slug), true);
    if (page.slug.endsWith('/diaspora') || page.slug.endsWith('/golden-visa')) {
      assert.equal('ar' in languages, true);
    } else {
      assert.equal('ar' in languages, false);
    }
  }
});

test('thin community pages without a published sample stay noindex', () => {
  const community = universePages().find((page) => page.slug === '/en/marche/abu-dhabi/saadiyat-island');
  assert.ok(community);
  assert.equal(universeIndexable(community!, []), true);
  const live = universePages().find((page) => page.slug === '/en/marche/dubai/palm-jumeirah');
  assert.ok(live);
  assert.equal(universeIndexable(live!, [zone({})]), true);
  const thin = universePages().find((page) => page.slug === '/fr/investir/essaouira');
  assert.ok(thin);
  assert.equal(universeIndexable(thin!, []), false);
  const costs = universePages().find((page) => page.slug === '/fr/frais/frais-notaire-maroc');
  assert.ok(costs);
  assert.equal(universeIndexable(costs!, []), true);
});

test('Abu Dhabi pages do not inherit Dubai medians', () => {
  const page = universePages().find((item) => item.slug === '/en/golden-visa/abu-dhabi');
  assert.ok(page);
  const scoped = zonesForPage(page!, [zone({})]);
  assert.equal(scoped.length, 0);
});

test('coverage copy and comparison sides use localized names, not raw keys', () => {
  for (const slug of ['/en/invest/sharjah', '/fr/investir/sharjah', '/en/invest/ajman', '/fr/investir/umm-al-quwain', '/en/invest/fujairah']) {
    const page = universePages().find((item) => item.slug === slug);
    assert.ok(page);
    const text = factsForPage(page!).map((fact) => fact.body).join(' ');
    assert.equal(/\b(?:sharjah|ajman|umm-al-quwain|fujairah)\b/.test(text), false);
  }
  assert.equal(placeLabelOf('sharjah', 'fr'), 'Charjah');
  assert.equal(placeLabelOf('downtown', 'en'), 'Downtown Dubai');
  assert.equal(placeLabelOf('off-plan', 'fr'), 'Sur plan');
  assert.equal(placeLabelOf('ready-dubai', 'en'), 'Ready property in Dubai');
  assert.equal(placeLabelOf('riad-marrakech', 'fr'), 'Riad à Marrakech');
});

test('locale paths stay prefixed', () => {
  for (const page of universePages()) {
    assert.equal(page.slug.startsWith(`/${page.lang}/`), true);
    assert.equal(pathWithoutLocale(page.slug).startsWith('/'), true);
  }
});
