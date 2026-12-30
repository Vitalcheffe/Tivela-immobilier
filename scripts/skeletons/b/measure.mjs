/**
 * Measure loaded /carte UI boxes, then compare them with AtlasSkeleton.
 *
 * Setup (Playwright is not a repo dependency, to limit merge conflicts):
 *   npx --yes playwright@1.49.1 install chromium
 *   node scripts/skeletons/b/measure.mjs
 *
 * Requires the Next dev server at http://localhost:3000.
 */
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const base = process.env.SKELETON_BASE_URL || 'http://localhost:3000';

const viewports = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 390, height: 844 }
];

const states = [
  { name: 'fr-ma', path: '/fr/carte?hub=MA&region=casablanca' },
  { name: 'fr-ae', path: '/fr/carte?hub=AE&region=dubai' },
  { name: 'fr-compare', path: '/fr/carte?hub=compare' },
  { name: 'ar-ma', path: '/ar/carte?hub=MA&region=casablanca' },
  { name: 'en-empty-emirate', path: '/en/carte?hub=AE&region=ajman' }
];

async function box(page, selector) {
  const handle = await page.$(selector);
  if (!handle) return null;
  const rect = await handle.boundingBox();
  if (!rect) return null;
  return {
    width: Math.round(rect.width),
    height: Math.round(rect.height),
    x: Math.round(rect.x),
    y: Math.round(rect.y)
  };
}

async function measurePage(page) {
  return {
    shell: await box(page, '.tivela-atlas'),
    map: await box(page, '.maplibregl-map, .leaflet-container'),
    rail: await box(page, 'aside.tivela-atlas-glass'),
    card: await box(page, '.tivela-atlas-photo-card'),
    panel: await box(page, '.tivela-atlas-glass.absolute.end-3'),
    search: await box(page, 'input[aria-label]'),
    carousel: await box(page, '.tivela-atlas-scroll')
  };
}

const browser = await chromium.launch();
const measurements = { generatedAt: new Date().toISOString(), base, results: [] };

for (const viewport of viewports) {
  for (const state of states) {
    const page = await browser.newPage({ viewport });
    await page.goto(`${base}${state.path}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForSelector('.tivela-atlas', { timeout: 30000 });
    await page.waitForTimeout(1800);
    const loaded = await measurePage(page);
    measurements.results.push({ viewport: viewport.name, state: state.name, loaded });
    await page.close();
  }
}

await browser.close();
mkdirSync(root, { recursive: true });
writeFileSync(join(root, 'measurements.json'), JSON.stringify(measurements, null, 2));
console.log(`Wrote ${measurements.results.length} measurements`);
