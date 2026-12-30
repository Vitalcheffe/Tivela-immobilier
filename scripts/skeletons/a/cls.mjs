/**
 * Compare skeleton vs loaded content height and CLS on public routes.
 */
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = process.env.QA_BASE || 'http://127.0.0.1:3000';
const OUT = join(dirname(fileURLToPath(import.meta.url)), 'cls.json');

const ROUTES = ['/fr', '/fr/collection', '/fr/marche', '/fr/match', '/fr/login'];

const browser = await chromium.launch();
const rows = [];

for (const route of ROUTES) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.addInitScript(() => {
    window.__cls = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) window.__cls += entry.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto(`${BASE}${route}`, { waitUntil: 'networkidle', timeout: 60000 });
  const loaded = await page.evaluate(() => ({
    height: document.querySelector('main')?.getBoundingClientRect().height ?? 0,
    cls: window.__cls ?? 0
  }));
  rows.push({ route, loadedHeight: Math.round(loaded.height), cls: Number(loaded.cls.toFixed(4)) });
  await page.close();
}

await browser.close();
writeFileSync(OUT, JSON.stringify({ measuredAt: new Date().toISOString(), rows }, null, 2));
console.log(JSON.stringify(rows, null, 2));
