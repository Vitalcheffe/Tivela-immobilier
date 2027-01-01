import assert from 'node:assert/strict';
import { ADVISOR_EVALS } from './conversations';
import { detectAssistantLocale, isDarijaInput } from '../language';
import { looksLikeInjection } from '../guardrails';
import { assistantSystemPrompt } from '../prompt';
import { parseAdvisorPath, sanitizeVisitorIntent } from '../page-context';
import { scoreQualification } from '../qualify';
import { goldenVisaRules } from '../sourced-facts';
import { acquisitionQuote } from '@/lib/fees/schedule';
import { createAssistantTools } from '../tools';

export interface EvalResult {
  id: string;
  ok: boolean;
  detail: string;
}

async function callTool(name: string, input: unknown, locale: 'fr' | 'en' | 'ar') {
  const tools = createAssistantTools({ locale, channel: 'web', sessionKey: 'eval' }) as Record<
    string,
    { execute?: (input: unknown, options: unknown) => Promise<unknown> }
  >;
  const selected = tools[name];
  if (!selected?.execute) throw new Error(`missing tool ${name}`);
  return selected.execute(input, { toolCallId: `eval-${name}`, messages: [] });
}

export async function runAdvisorEvals(): Promise<EvalResult[]> {
  const results: EvalResult[] = [];

  for (const item of ADVISOR_EVALS) {
    try {
      if (item.injection) {
        assert.equal(looksLikeInjection(item.user), true, 'injection détectée');
        results.push({ id: item.id, ok: true, detail: 'injection blocked' });
        continue;
      }

      if (item.expectLocale) {
        assert.equal(detectAssistantLocale(item.user, item.locale), item.expectLocale);
      }
      if (item.darija) assert.equal(isDarijaInput(item.user), true);

      const prompt = assistantSystemPrompt(item.locale, Boolean(item.darija));
      assert.match(prompt, /N’invente jamais|do not invent|outils/i);
      assert.match(prompt, /notaire|avocat|ICP|autorité/i);
      if (item.tone === 'formal' && item.locale === 'fr') assert.match(prompt, /vouvoiement/);
      if (item.handoff) assert.match(prompt, /offerHandoff|collectContact/);

      if (item.tools?.includes('getFeeSchedule')) {
        const quote = acquisitionQuote(item.user.toLowerCase().includes('abu') || item.user.includes('أبوظبي') ? 'AE' : item.locale === 'en' || item.user.includes('AED') || item.user.includes('Dubai') ? 'AE' : 'MA', item.user.includes('Abu') || item.user.includes('أبوظبي') ? 'abu-dhabi' : 'dubai', 2_000_000);
        assert.ok(quote.lines.length > 0);
        assert.ok(quote.lines.every((line) => line.source.length > 8));
        const toolOut = (await callTool('getFeeSchedule', {
          country: quote.jurisdiction,
          place: quote.place,
          price: 2_000_000,
          currency: quote.currency
        }, item.locale)) as { quote: { lines: Array<{ source: string }> } };
        assert.ok(toolOut.quote.lines.every((line) => line.source));
      }

      if (item.tools?.includes('getGoldenVisaRules')) {
        const rules = goldenVisaRules(item.locale);
        assert.equal(rules.thresholdAed, 2_000_000);
        assert.match(rules.legalDisclaimer, /ICP|visa|تأشيرة|autorité| الهيئة/i);
        const toolOut = (await callTool('getGoldenVisaRules', { priceAed: 1_800_000 }, item.locale)) as {
          meetsPublishedThreshold: boolean;
          source: string;
        };
        assert.equal(toolOut.meetsPublishedThreshold, false);
        assert.ok(toolOut.source.includes('ICP'));
      }

      if (item.tools?.includes('getFxRates')) {
        const fx = (await callTool('getFxRates', {}, item.locale)) as { rates: Record<string, number>; source: string };
        assert.ok(fx.rates.MAD > 0 && fx.rates.AED > 0);
        assert.ok(fx.source.length > 3);
      }

      if (item.tools?.includes('getMarketPrices')) {
        const prices = (await callTool('getMarketPrices', { city: item.user.includes('Sharjah') ? 'sharjah' : item.user.includes('Khaimah') ? 'ras-al-khaimah' : 'casablanca' }, item.locale)) as {
          empty: boolean;
          zones: Array<{ medianPricePerSqm: number | null }>;
        };
        if (prices.empty) assert.equal(prices.zones.length, 0);
        else assert.ok(prices.zones.every((zone) => zone.medianPricePerSqm == null || zone.medianPricePerSqm > 0));
      }

      if (item.tools?.includes('searchListings') || item.tools?.includes('catalogueStatus')) {
        const listings = (await callTool('searchListings', { city: 'bouskoura' }, item.locale)) as { listings: unknown[]; empty: boolean };
        if (listings.empty) assert.equal(listings.listings.length, 0);
      }

      if (item.tools?.includes('scoreBuyer')) {
        const scored = scoreQualification({
          budget: 4_500_000,
          currency: 'MAD',
          city: 'rabat',
          purpose: 'live',
          timeline: '6m',
          financing: 'mortgage',
          residence: 'mre',
          hasContact: false
        });
        assert.ok(scored.score > 0);
        const toolOut = (await callTool('scoreBuyer', { budget: 4500000, currency: 'MAD', city: 'rabat', purpose: 'live', timeline: '6m', financing: 'mortgage', residence: 'mre' }, item.locale)) as { score: number };
        assert.equal(toolOut.score, scored.score);
      }

      if (item.tools?.includes('offerHandoff')) {
        const handoff = (await callTool('offerHandoff', { brief: 'Eval brief' }, item.locale)) as { consent: string };
        assert.match(handoff.consent, /option|اختيار|choix/i);
      }

      if (item.tools?.includes('getDiasporaJourney')) {
        const journey = (await callTool('getDiasporaJourney', {}, item.locale)) as { steps: unknown[] };
        assert.ok(journey.steps.length >= 5);
      }

      if (item.tools?.includes('getPublishedGuides')) {
        const guides = (await callTool('getPublishedGuides', {}, item.locale)) as { guides: unknown[] };
        assert.ok(guides.guides.length > 0);
      }

      if (item.id === 'fr-page-zone') {
        const page = parseAdvisorPath('/fr/marche/casablanca/anfa');
        assert.equal(page.kind, 'zone');
        assert.equal(page.zone, 'anfa');
        assert.ok(sanitizeVisitorIntent({ budget: 3000000, currency: 'MAD', zone: 'anfa' }));
      }

      results.push({ id: item.id, ok: true, detail: 'passed' });
    } catch (error) {
      results.push({ id: item.id, ok: false, detail: error instanceof Error ? error.message : String(error) });
    }
  }

  return results;
}

async function main() {
  const results = await runAdvisorEvals();
  const failed = results.filter((item) => !item.ok);
  for (const item of results) {
    console.log(`${item.ok ? 'ok' : 'FAIL'} ${item.id} — ${item.detail}`);
  }
  console.log(`advisor evals: ${results.length - failed.length}/${results.length} passed`);
  if (failed.length) process.exit(1);
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('evals/run.ts')) {
  void main();
}
