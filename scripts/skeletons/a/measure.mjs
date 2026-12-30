/**
 * Measure loaded public UI boxes for workstream A.
 * Setup: npx --yes playwright@1.51.1 install chromium
 *        npm run build && npm run start -- --port 3000
 */
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = process.env.QA_BASE || 'http://127.0.0.1:3000';
const OUT = join(dirname(fileURLToPath(import.meta.url)), 'measurements.json');

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 390, height: 844 }
];

const PAGES = [
  { id: 'home', path: '/fr' },
  { id: 'home-ar', path: '/ar' },
  { id: 'collection', path: '/fr/collection' },
  { id: 'marche', path: '/fr/marche' },
  { id: 'marche-ae', path: '/fr/marche?hub=AE' },
  { id: 'match', path: '/fr/match' },
  { id: 'login', path: '/fr/login' },
  { id: 'zone', path: '/fr/marche/casablanca/anfa' }
];

const SELECTORS = {
  header: 'header',
  hero: 'main h1',
  search: 'main form',
  intent: 'main section a[href*="intent=buy"]',
  zoneCard: 'main a[href*="/marche/"]',
  matchCard: 'main .rounded-\\[28px\\]',
  loginForm: 'main form, form',
  footer: 'footer'
};

async function box(page, selector) {
  const handle = page.locator(selector).first();
  if ((await handle.count()) === 0) return null;
  const rect = await handle.boundingBox();
  if (!rect) return null;
  return {
    width: Math.round(rect.width),
    height: Math.round(rect.height),
    x: Math.round(rect.x),
    y: Math.round(rect.y)
  };
}

const browser = await chromium.launch();
const results = [];

for (const viewport of VIEWPORTS) {
  for (const localePath of PAGES) {
    const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height } });
    await page.goto(`${BASE}${localePath.path}`, { waitUntil: 'networkidle', timeout: 60000 });
    const measurements = {};
    for (const [name, selector] of Object.entries(SELECTORS)) {
      measurements[name] = await box(page, selector);
    }
    const cards = await page.locator('main a[href*="/marche/"]').evaluateAll((nodes) =>
      nodes.slice(0, 6).map((node) => {
        const rect = node.getBoundingClientRect();
        return { width: Math.round(rect.width), height: Math.round(rect.height) };
      })
    );
    results.push({
      page: localePath.id,
      path: localePath.path,
      viewport: viewport.name,
      width: viewport.width,
      measurements,
      zoneCards: cards
    });
    await page.close();
  }
}

await browser.close();
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify({ measuredAt: new Date().toISOString(), base: BASE, results }, null, 2));
console.log(`wrote ${OUT} (${results.length} states)`);
