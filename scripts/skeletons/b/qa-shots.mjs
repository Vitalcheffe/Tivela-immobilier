import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const out = '/opt/cursor/artifacts/qa';
mkdirSync(out, { recursive: true });
const base = 'http://localhost:3000';

const shots = [
  { name: 'desktop-1440-fr', width: 1440, height: 900, path: '/fr/carte?hub=MA&region=casablanca' },
  { name: 'wide-1920-fr', width: 1920, height: 1080, path: '/fr/carte?hub=MA&region=casablanca' },
  { name: 'laptop-1024-fr', width: 1024, height: 768, path: '/fr/carte?hub=MA&region=casablanca' },
  { name: 'tablet-768-fr', width: 768, height: 1024, path: '/fr/carte?hub=AE&region=dubai' },
  { name: 'phone-390-fr', width: 390, height: 844, path: '/fr/carte?hub=MA&region=casablanca', mobile: true },
  { name: 'phone-360-fr', width: 360, height: 800, path: '/fr/carte?hub=MA&region=casablanca', mobile: true },
  { name: 'phone-390-ar', width: 390, height: 844, path: '/ar/carte?hub=MA&region=casablanca', mobile: true },
  { name: 'desktop-1440-ar', width: 1440, height: 900, path: '/ar/carte?hub=compare' },
  { name: 'desktop-compare', width: 1440, height: 900, path: '/fr/carte?hub=compare' }
];

const browser = await chromium.launch();
for (const shot of shots) {
  const page = await browser.newPage({
    viewport: { width: shot.width, height: shot.height },
    hasTouch: Boolean(shot.mobile),
    isMobile: Boolean(shot.mobile)
  });
  await page.goto(`${base}${shot.path}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForSelector('.tivela-atlas', { timeout: 30000 });
  await page.waitForTimeout(2200);
  await page.screenshot({ path: `${out}/probe-${shot.name}.png` });
  const search = await page.locator('input[placeholder]').first().boundingBox().catch(() => null);
  const filters = await page.getByRole('button', { name: /Filtres|Filters|عوامل/ }).count();
  console.log(shot.name, { search, filters });
  await page.close();
}
await browser.close();
