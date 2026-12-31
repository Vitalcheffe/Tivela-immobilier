/* Crawl d'audit « client exigeant » : erreurs console/page/réseau,
 * débordement horizontal, cibles tactiles < 44 px, inputs < 16 px,
 * SEO de base (title, description, canonical, OG, JSON-LD).
 * Usage : node tools/audit-crawl.mjs [base] [pagesCsvOptionnel]
 * Les pages par défaut couvrent celles non crawlées par le premier passage. */
import { chromium } from '/home/z/.npm-global/lib/node_modules/playwright/index.mjs';

const BASE = process.argv[2] || 'https://tivela.ma';
const PAGES = (process.argv[3]
  ? process.argv[3].split(',')
  : [
      '/fr/a-propos', '/fr/agences', '/fr/brand', '/fr/collection/comparer',
      '/fr/confidentialite', '/fr/golden-visa', '/fr/guides', '/fr/investir',
      '/fr/marche/comparer', '/fr/match', '/fr/memo', '/fr/mentions-legales',
      '/fr/off-market', '/fr/pour-acheteurs', '/fr/pour-agences',
      '/fr/pour-agents', '/fr/pour-promoteurs', '/fr/pour-proprietaires',
      '/fr/processus-achat', '/fr/simulateur', '/fr/studio', '/fr/tarifs',
      '/fr/vendre-express', '/fr/estimation', '/fr/rapport-marche',
      '/fr/guides/frais-notaire-maroc-eviter-pieges', '/fr/marche/dubai/meydan'
    ]
).filter(Boolean);

const ONLY = process.env.CRAWL_PROFILE;
const PROFILES = (ONLY ? [] : [
  { name: 'mobile', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, tapCheck: true, fontCheck: true },
  { name: 'desktop', viewport: { width: 1280, height: 800 }, isMobile: false, hasTouch: false, tapCheck: false, fontCheck: false }])
  .concat(ONLY === 'mobile' ? [{ name: 'mobile', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, tapCheck: true, fontCheck: true }] : [])
  .concat(ONLY === 'desktop' ? [{ name: 'desktop', viewport: { width: 1280, height: 800 }, isMobile: false, hasTouch: false, tapCheck: false, fontCheck: false }] : []);

const browser = await chromium.launch();
let totalIssues = 0;
const summary = [];

for (const profile of PROFILES) {
  const ctx = await browser.newContext({ viewport: profile.viewport, isMobile: profile.isMobile, hasTouch: profile.hasTouch, locale: 'fr-FR' });
  for (const path of PAGES) {
    const page = await ctx.newPage();
    const issues = { console: [], page: [], net: [] };
    page.on('pageerror', (e) => issues.page.push(String(e.message).slice(0, 140)));
    page.on('console', (m) => { if (m.type() === 'error') issues.console.push(m.text().slice(0, 140)); });
    page.on('requestfailed', (r) => {
      if (r.failure()?.errorText !== 'net::ERR_ABORTED') issues.net.push(`${r.url().slice(0, 90)} ${r.failure()?.errorText ?? ''}`);
    });
    try {
      const res = await page.goto(BASE + path, { waitUntil: 'networkidle', timeout: 45000 });
      const status = res?.status() ?? 0;
      await page.waitForTimeout(600);

      const checks = await page.evaluate((p) => {
        const out = { overflow: 0, smallTargets: [], smallInputs: [], seo: {}, innerW: innerWidth, mq768: matchMedia('(min-width: 768px)').matches };
        out.overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
        if (p.tapCheck) {
          for (const el of document.querySelectorAll('a,button,select,input:not([type=hidden]),label,summary,[role=button]')) {
            const r = el.getBoundingClientRect();
            const visible = r.width > 1 && r.height > 1 && getComputedStyle(el).visibility !== 'hidden';
            const offscreen = r.bottom < -40 || r.top > innerHeight + 200;
            if (visible && !offscreen && (r.height < 44 && r.width < 44) && getComputedStyle(el).pointerEvents !== 'none')
              out.smallTargets.push(`${el.tagName.toLowerCase()}.${(el.className + '').toString().split(' ')[0]} ${Math.round(r.width)}x${Math.round(r.height)}`);
            if (out.smallTargets.length >= 4) break;
          }
        }
        if (p.fontCheck) {
          for (const el of document.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]),textarea,select')) {
            const fs = parseFloat(getComputedStyle(el).fontSize);
            if (fs < 16 && el.getBoundingClientRect().height > 1)
              out.smallInputs.push(`${el.tagName.toLowerCase()}#${el.id || ''} ${fs}px`);
            if (out.smallInputs.length >= 4) { out.inputDump = out.smallInputs.slice(); break; }
          }
        }
        const t = document.querySelector('title');
        const md = document.querySelector('meta[name=description]');
        const can = document.querySelector('link[rel=canonical]');
        const og = document.querySelector('meta[property="og:title"]');
        out.seo = {
          title: (t?.textContent || '').trim().slice(0, 70),
          desc: (md?.content || '').length,
          canonical: can?.href ?? null,
          og: !!og,
          jsonld: [...document.querySelectorAll('script[type="application/ld+json"]')].filter((s) => { try { JSON.parse(s.textContent); return true; } catch { return false; } }).length,
          jsonldBad: [...document.querySelectorAll('script[type="application/ld+json"]')].filter((s) => { try { JSON.parse(s.textContent); return false; } catch { return true; } }).length
        };
        return out;
      }, profile);

      const probs = [];
      if (status >= 400) probs.push(`HTTP ${status}`);
      if (issues.console.length) probs.push(`console:${issues.console.length}`);
      if (issues.page.length) probs.push(`pageerr:${issues.page.length}`);
      if (issues.net.length) probs.push(`net:${issues.net.length}`);
      if (checks.overflow > 1) probs.push(`overflow:${checks.overflow}px`);
      if (checks.smallTargets.length) probs.push(`tap<44:${checks.smallTargets.length}`);
      if (checks.smallInputs.length) probs.push(`font<16:${checks.smallInputs.length}`);
      if (!checks.seo.title) probs.push('no-title');
      if (checks.seo.desc === 0) probs.push('no-desc');
      if (checks.seo.jsonldBad > 0) probs.push('jsonld-bad');

      totalIssues += probs.length;
      summary.push(`${probs.length ? '✗' : '✓'} [${profile.name}] ${path} ${probs.join(' ')}`);
      if (probs.length) {
        if (issues.console[0]) summary.push(`    console: ${issues.console[0]}`);
        if (issues.page[0]) summary.push(`    pageerr: ${issues.page[0]}`);
        if (issues.net[0]) summary.push(`    net: ${issues.net[0]}`);
        if (checks.smallTargets[0]) summary.push(`    tap: ${checks.smallTargets.slice(0, 3).join(' | ')}`);
        if (checks.smallInputs[0]) summary.push(`    font: ${checks.smallInputs.slice(0, 3).join(' | ')} | innerW=${checks.innerW} mq768=${checks.mq768}`);
      }
    } catch (e) {
      totalIssues += 1;
      summary.push(`✗ [${profile.name}] ${path} CRASH ${String(e.message).slice(0, 100)}`);
    }
    await page.close();
  }
  await ctx.close();
}
await browser.close();
console.log(summary.join('\n'));
console.log(`\n=== ${PAGES.length} pages x ${PROFILES.length} profils — ${totalIssues} problèmes ===`);
