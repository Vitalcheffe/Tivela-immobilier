/**
 * Measure loaded workspace UIs for skeleton sizing.
 * Setup: production server on BASE_URL (default http://127.0.0.1:3002).
 * Run: node scripts/skeletons/c/measure.mjs
 * Playwright is resolved from npx/global or /tmp/pw if present.
 */
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
function loadPlaywright() {
  try {
    return require('playwright');
  } catch {
    return require('/tmp/pw/node_modules/playwright');
  }
}

const { chromium } = loadPlaywright();
const BASE = process.env.BASE_URL || 'http://127.0.0.1:3002';
const OUT = join(dirname(fileURLToPath(import.meta.url)), 'measurements.json');

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 390, height: 844 }
];

const PAGES = [
  { id: 'gateway-fr', path: '/fr/workspace' },
  { id: 'buyer-fr-empty', path: '/fr/workspace/acheteur' },
  { id: 'buyer-ar-empty', path: '/ar/workspace/acheteur' },
  { id: 'buyer-fr-zone', path: '/fr/workspace/acheteur?zone=anfa-prestige' },
  { id: 'owner-fr', path: '/fr/workspace/proprietaire' },
  { id: 'agent-fr', path: '/fr/workspace/agent' },
  { id: 'agency-fr', path: '/fr/workspace/agence' },
  { id: 'developer-fr', path: '/fr/workspace/promoteur' }
];

async function box(page, selector) {
  const handle = await page.$(selector);
  if (!handle) return null;
  const rect = await handle.boundingBox();
  if (!rect) return null;
  return {
    x: Math.round(rect.x),
    y: Math.round(rect.y),
    width: Math.round(rect.width),
    height: Math.round(rect.height)
  };
}

const browser = await chromium.launch();
const measurements = { generatedAt: new Date().toISOString(), base: BASE, runs: [] };

for (const viewport of VIEWPORTS) {
  for (const pageDef of PAGES) {
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();
    await page.goto(`${BASE}${pageDef.path}`, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(400);
    const run = {
      page: pageDef.id,
      path: pageDef.path,
      viewport: viewport.name,
      width: viewport.width,
      boxes: {
        shell: await box(page, '.tivela-os-shell'),
        top: await box(page, '[data-skel="top"]'),
        title: await box(page, '[data-skel="title"]'),
        next: await box(page, '[data-skel="next"]'),
        bento: await box(page, '[data-skel="bento"]'),
        budget: await box(page, '[data-skel="budget"]'),
        zones: await box(page, '[data-skel="zones"]'),
        gatewayCard: await box(page, '[data-skel="gateway-card"]')
      }
    };
    measurements.runs.push(run);
    await context.close();
  }
}

await browser.close();
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(measurements, null, 2));
console.log(`wrote ${OUT} (${measurements.runs.length} runs)`);
