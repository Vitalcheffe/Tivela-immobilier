import assert from 'node:assert/strict';
import { test } from 'node:test';
import { importTemplateCsv, parseCsv } from './csv.ts';
import { parseFeedDocument } from './feed-parse.ts';
import { applyMapping, suggestMapping, validateImportRow } from './import-validate.ts';
import { extractBrochureHeuristically } from './brochure-heuristic.ts';
import { BrochureExtractionSchema } from './brochure-schema.ts';
import { parseRobots } from '../market-intel/robots.ts';
import { parseAggregateHints, median } from '../market-intel/parse-aggregates.ts';
import { normalizeCity } from './limits.ts';

test('csv parser keeps quoted commas and french headers', () => {
  const parsed = parseCsv('titre,description\n"Villa, Anfa","Maison familiale avec jardin et garage."\n');
  assert.equal(parsed.headers[0], 'titre');
  assert.equal(parsed.rows[0].titre, 'Villa, Anfa');
  assert.match(importTemplateCsv(), /reference,title/);
});

test('column mapping and row validation catch bad prices', () => {
  const mapping = suggestMapping(['Titre', 'Description', 'Ville', 'Prix', 'Surface']);
  assert.equal(mapping.Titre, 'title');
  const mapped = applyMapping(
    { Titre: 'Villa Anfa', Description: 'trop court', Ville: 'Casablanca', Prix: 'abc', Surface: '120' },
    mapping
  );
  const invalid = validateImportRow(mapped);
  assert.equal(invalid.ok, false);
  const valid = validateImportRow(
    applyMapping(
      {
        title: 'Villa Anfa jardin',
        description: 'Villa familiale avec jardin, proche des ecoles et du front de mer.',
        city: 'Casablanca',
        price: '8500000',
        surface: '420',
        category: 'villa'
      },
      { title: 'title', description: 'description', city: 'city', price: 'price', surface: 'surface', category: 'category' }
    )
  );
  assert.equal(valid.ok, true);
});

test('json and xml feeds flatten listings', () => {
  const json = parseFeedDocument(
    JSON.stringify({
      listings: [{ reference: 'A1', title: 'Studio Marina', price: 900000, photos: ['https://cdn.example/a.jpg'] }]
    })
  );
  assert.equal(json.format, 'json');
  assert.equal(json.rows[0].reference, 'A1');
  const xml = parseFeedDocument('<root><ad><reference>B2</reference><title>Villa Rabat</title><price>1200000</price></ad></root>');
  assert.equal(xml.format, 'xml');
  assert.equal(xml.rows[0].reference, 'B2');
});

test('brochure heuristic extracts programme, city and payment plan', () => {
  const extraction = extractBrochureHeuristically(
    'Programme : Les Jardins d’Anfa\nPromoteur : Atlas Living\nCasablanca\nAdresse : Boulevard d’Anfa\n20% reservation\n80% livraison\nLivraison : T4 2027\nA partir de 2 400 000 MAD\n2 chambres 86 m2'
  );
  assert.equal(BrochureExtractionSchema.safeParse(extraction).success, true);
  assert.match(extraction.programme_name || '', /Jardins/);
  assert.equal(normalizeCity(extraction.city), 'casablanca');
  assert.equal(extraction.payment_plan.length >= 2, true);
});

test('robots.txt longest rule wins and aggregates stay numeric', () => {
  const robots = parseRobots('User-agent: *\nDisallow: /\nAllow: /fr/\n', 'TivelaMarketIntel');
  assert.equal(robots.allowed('/fr/ct/casablanca'), true);
  assert.equal(robots.allowed('/admin'), false);
  const hints = parseAggregateHints('<p>1 240 annonces</p><p>12 500 MAD / m²</p>');
  assert.equal(hints.listingVolume, 1240);
  assert.equal(hints.pricePerSqm, 12500);
  assert.equal(parseAggregateHints('<p>12 000 MAD / mois</p>').pricePerSqm, null);
  assert.equal(median([10, 30, 20]), 20);
});
