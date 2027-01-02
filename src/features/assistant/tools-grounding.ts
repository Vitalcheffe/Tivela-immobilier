import { tool } from 'ai';
import { z } from 'zod';
import { getDeveloperProjects, getMarketZones, getProperties, toZoneMedian } from '@/lib/data';
import { acquisitionQuote } from '@/lib/fees/schedule';
import { convert } from '@/lib/currency';
import { SITE } from '@/lib/constants';
import { loadCatalogueProgramme } from '@/features/catalogue/load-programme';
import { paymentLines } from '@/features/catalogue/payment-math';
import { findZoneByName } from './market';
import { loadFxSnapshot } from './fx';
import { diasporaJourney, goldenVisaRules, publishedGuides } from './sourced-facts';
import { qualificationSummary, scoreQualification, type QualificationInput } from './qualify';
import type { AssistantLocale } from './language';

export interface GroundingToolContext {
  locale: AssistantLocale;
  channel: 'web' | 'whatsapp';
  sessionKey: string;
  phone?: string | null;
}

function localeOf(ctx: GroundingToolContext): AssistantLocale {
  return ctx.locale;
}

export function createGroundingTools(ctx: GroundingToolContext) {
  const locale = localeOf(ctx);

  return {
    getFeeSchedule: tool({
      description:
        'Calcule le coût d’acquisition réel à partir du barème Tivela (Maroc ou un émirat). Cite chaque ligne et sa source. Indicatif, pas un décompte notarial.',
      inputSchema: z.object({
        country: z.enum(['MA', 'AE']),
        place: z.string().max(40).optional(),
        price: z.number().positive().max(1_000_000_000),
        currency: z.enum(['MAD', 'AED', 'EUR', 'USD']).optional()
      }),
      execute: async (input) => {
        const fx = await loadFxSnapshot();
        const native = input.country === 'AE' ? 'AED' : 'MAD';
        const from = input.currency ?? native;
        const price = Math.round(convert(input.price, from, native, fx.rates));
        const place = (input.place || (input.country === 'AE' ? 'dubai' : 'morocco')).toLowerCase();
        const quote = acquisitionQuote(input.country, place, price);
        return {
          indicative: true,
          fxLive: fx.live,
          fxSource: fx.source,
          quote: {
            jurisdiction: quote.jurisdiction,
            place: quote.place,
            price: quote.price,
            currency: quote.currency,
            lines: quote.lines.map((line) => ({
              id: line.id,
              label: line.label[locale],
              amount: Math.round(line.amount),
              source: line.source
            })),
            totalFees: Math.round(quote.totalFees),
            totalAcquisition: Math.round(quote.totalAcquisition),
            effectiveRatePct: quote.effectiveRatePct,
            sourceNote: quote.sourceNote[locale]
          }
        };
      }
    }),

    getFxRates: tool({
      description: 'Donne les taux MAD/AED/EUR/USD utilisés par Tivela, avec source, date et si le taux est live ou de secours.',
      inputSchema: z.object({}),
      execute: async () => {
        const fx = await loadFxSnapshot();
        return fx;
      }
    }),

    budgetToSqm: tool({
      description:
        'Convertit un budget en surface indicative (budget / médiane de zone) pour le Maroc et les EAU. N’invente aucune médiane : si la zone n’a pas de donnée, le dit.',
      inputSchema: z.object({
        budget: z.number().positive(),
        currency: z.enum(['MAD', 'AED', 'EUR', 'USD']),
        maZone: z.string().max(60).optional(),
        aeZone: z.string().max(60).optional(),
        maCity: z.string().max(40).optional(),
        aeCity: z.string().max(40).optional()
      }),
      execute: async (input) => {
        const [zones, fx] = await Promise.all([getMarketZones().then((rows) => rows.map(toZoneMedian)), loadFxSnapshot()]);
        const pick = (city: string | undefined, zone: string | undefined, country: 'MA' | 'AE') => {
          if (zone) return findZoneByName(zones, zone, city);
          return zones.find((row) => row.country === country && (!city || row.city === city.toLowerCase())) ?? null;
        };
        const ma = pick(input.maCity ?? 'casablanca', input.maZone, 'MA');
        const ae = pick(input.aeCity ?? 'dubai', input.aeZone, 'AE');
        const side = (zone: typeof ma, native: 'MAD' | 'AED') => {
          if (!zone || !(zone.medianPricePerSqm > 0)) {
            return { empty: true, reason: 'no_published_median' as const };
          }
          const budgetNative = convert(input.budget, input.currency, native, fx.rates);
          return {
            empty: false,
            zone: zone.name[locale],
            city: zone.cityLabel[locale],
            slug: zone.slug,
            currency: native,
            medianPricePerSqm: Math.round(zone.medianPricePerSqm),
            sampleCount: zone.sampleCount,
            budgetNative: Math.round(budgetNative),
            sqm: Math.round((budgetNative / zone.medianPricePerSqm) * 10) / 10
          };
        };
        return {
          indicative: true,
          fxLive: fx.live,
          fxSource: fx.source,
          morocco: side(ma, 'MAD'),
          uae: side(ae, 'AED'),
          empty: !ma && !ae
        };
      }
    }),

    getProgrammeLots: tool({
      description:
        'Lit un programme publié et ses lots. Catalogue vide = le dire. Aucun lot inventé. Inclut l’échéancier publié s’il existe.',
      inputSchema: z.object({
        slug: z.string().min(1).max(120),
        lotCode: z.string().max(40).optional()
      }),
      execute: async (input) => {
        const bundle = await loadCatalogueProgramme(input.slug);
        if (!bundle) return { empty: true, reason: 'programme_not_found' };
        const lots = bundle.immersive.lots
          .filter((lot) => (input.lotCode ? lot.code.toLowerCase() === input.lotCode.toLowerCase() : true))
          .slice(0, 12)
          .map((lot) => ({
            code: lot.code,
            status: lot.status,
            surface: lot.surface,
            price: lot.price,
            currency: lot.currency,
            bedrooms: lot.bedrooms,
            floor: lot.floor_label,
            typology: lot.typology
          }));
        const plan = bundle.project.payment_plan ?? [];
        const price = lots[0]?.price ?? bundle.programme.priceFrom ?? null;
        return {
          empty: lots.length === 0,
          fixture: bundle.fixture,
          programme: {
            slug: bundle.project.slug,
            title:
              locale === 'ar'
                ? bundle.project.title_ar || bundle.project.title
                : locale === 'en'
                  ? bundle.project.title_en || bundle.project.title
                  : bundle.project.title_fr || bundle.project.title,
            city: bundle.project.city,
            country: bundle.project.country,
            delivery: bundle.project.delivery_quarter,
            unitsAvailable: bundle.project.units_available
          },
          lots: lots.map((lot) => ({
            ...lot,
            planImage: bundle.immersive.lots.find((row) => row.code === lot.code)?.plan_image_url ?? null
          })),
          cover: bundle.programme.coverSrc || bundle.project.cover_src || null,
          gallery: (bundle.programme.gallery ?? [])
            .map((item) => item.src)
            .filter((src): src is string => Boolean(src && src.startsWith('/')))
            .slice(0, 4),
          paymentPlan:
            plan.length && price
              ? paymentLines(plan, price, locale).map((line) => ({ ...line, amount: Math.round(line.amount) }))
              : [],
          paymentPlanMissing: plan.length === 0
        };
      }
    }),

    getGoldenVisaRules: tool({
      description: 'Rappelle le seuil Golden Visa publié et sa source. Ce n’est pas une décision d’autorité.',
      inputSchema: z.object({
        priceAed: z.number().positive().optional()
      }),
      execute: async (input) => {
        const rules = goldenVisaRules(locale);
        const price = input.priceAed ?? null;
        return {
          ...rules,
          priceAed: price,
          gapAed: price == null ? null : Math.max(0, rules.thresholdAed - price),
          meetsPublishedThreshold: price == null ? null : price >= rules.thresholdAed
        };
      }
    }),

    getDiasporaJourney: tool({
      description: 'Donne les étapes sourcées du parcours diaspora / achat à distance publiées par Tivela.',
      inputSchema: z.object({}),
      execute: async () => diasporaJourney(locale)
    }),

    getPublishedGuides: tool({
      description: 'Liste ou ouvre un guide éditorial Tivela déjà publié. N’invente aucun guide.',
      inputSchema: z.object({
        slug: z.string().max(120).optional()
      }),
      execute: async (input) => publishedGuides(locale, input.slug)
    }),

    getZoneMap: tool({
      description: 'Donne les coordonnées GPS publiées d’une zone pour afficher une carte réelle. Aucune coordonnée inventée.',
      inputSchema: z.object({
        city: z.string().max(40).optional(),
        zone: z.string().min(2).max(60)
      }),
      execute: async (input) => {
        const zones = (await getMarketZones()).map(toZoneMedian);
        const matched = findZoneByName(zones, input.zone, input.city);
        if (!matched || !Number.isFinite(matched.lat) || !Number.isFinite(matched.lng)) {
          return { empty: true, reason: 'unknown_zone' };
        }
        return {
          empty: false,
          slug: matched.slug,
          zone: matched.name[locale],
          city: matched.cityLabel[locale],
          lat: matched.lat,
          lng: matched.lng,
          medianPricePerSqm: Math.round(matched.medianPricePerSqm),
          currency: matched.currency
        };
      }
    }),

    compareMarkets: tool({
      description: 'Compare deux zones publiées (médiane, rendement, échantillon, source). Si une zone manque, le dit.',
      inputSchema: z.object({
        leftZone: z.string().min(2).max(60),
        leftCity: z.string().max(40).optional(),
        rightZone: z.string().min(2).max(60),
        rightCity: z.string().max(40).optional()
      }),
      execute: async (input) => {
        const zones = (await getMarketZones()).map(toZoneMedian);
        const left = findZoneByName(zones, input.leftZone, input.leftCity);
        const right = findZoneByName(zones, input.rightZone, input.rightCity);
        const row = (zone: typeof left) =>
          zone
            ? {
                slug: zone.slug,
                zone: zone.name[locale],
                city: zone.cityLabel[locale],
                country: zone.country,
                currency: zone.currency,
                medianPricePerSqm: Math.round(zone.medianPricePerSqm),
                grossYieldPct: zone.grossYieldPct || null,
                sampleCount: zone.sampleCount,
                source: zone.source
              }
            : null;
        return { left: row(left), right: row(right), empty: !left || !right };
      }
    }),

    remoteBuyingChecklist: tool({
      description: 'Affiche la checklist d’achat à distance à partir des étapes diaspora publiées.',
      inputSchema: z.object({}),
      execute: async () => {
        const journey = diasporaJourney(locale);
        return {
          items: journey.steps.flatMap((step) => step.checks.map((label) => ({ step: step.title, label }))),
          disclaimer: journey.disclaimer
        };
      }
    }),

    scoreBuyer: tool({
      description:
        'Score un projet acheteur à partir des signaux déjà donnés (budget, ville, usage, délai, financement, résidence). N’enregistre rien. Sert à décider s’il faut proposer un humain.',
      inputSchema: z.object({
        budget: z.number().positive().optional(),
        currency: z.enum(['MAD', 'AED', 'EUR', 'USD']).optional(),
        city: z.string().max(40).optional(),
        purpose: z.enum(['live', 'invest', 'golden-visa', 'both']).optional(),
        timeline: z.enum(['immediate', '6m', '12m', 'exploring']).optional(),
        financing: z.enum(['cash', 'mortgage', 'unknown']).optional(),
        residence: z.enum(['resident', 'mre', 'gulf', 'europe', 'investor']).optional(),
        listingSlug: z.string().max(120).optional()
      }),
      execute: async (input) => {
        const scored = scoreQualification(input as QualificationInput);
        return {
          ...scored,
          summary: qualificationSummary(input as QualificationInput, locale),
          missing: [
            input.budget ? null : 'budget',
            input.city ? null : 'city',
            input.purpose ? null : 'purpose',
            input.timeline ? null : 'timeline',
            input.financing ? null : 'financing',
            input.residence ? null : 'residence'
          ].filter(Boolean)
        };
      }
    }),

    offerHandoff: tool({
      description:
        'Propose le passage à un humain : WhatsApp Tivela si le numéro public est configuré, et les créneaux de visite publiés. Ne force pas le contact.',
      inputSchema: z.object({
        brief: z.string().max(280).optional()
      }),
      execute: async (input) => {
        const phone = SITE.whatsappPhone;
        const text = input.brief?.trim() || (locale === 'en' ? 'Tivela advisor brief' : locale === 'ar' ? 'ملخص مستشار تيڤيلا' : 'Brief conseiller Tivela');
        return {
          whatsappUrl: phone ? `https://wa.me/${phone}?text=${encodeURIComponent(text)}` : null,
          whatsappConfigured: Boolean(phone),
          consent:
            locale === 'en'
              ? 'WhatsApp and a callback stay optional. Nothing is sent until you choose.'
              : locale === 'ar'
                ? 'واتساب وإعادة الاتصال اختياريان. لا يُرسل شيء قبل اختياركم.'
                : 'WhatsApp et le rappel restent optionnels. Rien n’est envoyé sans votre choix.'
        };
      }
    }),

    getZoneYield: tool({
      description:
        'Donne le rendement brut publié d’une zone, avec échantillon et source. Si le rendement n’est pas publié, le dit. N’invente aucun loyer.',
      inputSchema: z.object({
        city: z.string().max(40).optional(),
        zone: z.string().min(2).max(60),
        price: z.number().positive().optional(),
        currency: z.enum(['MAD', 'AED', 'EUR', 'USD']).optional()
      }),
      execute: async (input) => {
        const zones = (await getMarketZones()).map(toZoneMedian);
        const matched = findZoneByName(zones, input.zone, input.city);
        if (!matched || !(matched.grossYieldPct > 0)) {
          return { empty: true, reason: 'yield_unpublished' };
        }
        const price = input.price ?? null;
        const annual = price ? Math.round((price * matched.grossYieldPct) / 100) : null;
        return {
          empty: false,
          zone: matched.name[locale],
          city: matched.cityLabel[locale],
          grossYieldPct: matched.grossYieldPct,
          sampleCount: matched.sampleCount,
          source: matched.source,
          price,
          currency: input.currency ?? matched.currency,
          indicativeAnnual: annual,
          note:
            locale === 'en'
              ? 'Gross yield from the published zone aggregate. Not a guaranteed rent.'
              : locale === 'ar'
                ? 'عائد إجمالي من تجميع المنطقة المنشور. ليس إيجاراً مضموناً.'
                : 'Rendement brut de l’agrégat de zone publié. Pas un loyer garanti.'
        };
      }
    }),

    catalogueStatus: tool({
      description: 'Dit si le catalogue publié (annonces et programmes) est vide. À utiliser avant d’affirmer qu’un bien existe.',
      inputSchema: z.object({}),
      execute: async () => {
        const [listings, programmes] = await Promise.all([getProperties(), getDeveloperProjects()]);
        return {
          listings: listings.length,
          programmes: programmes.length,
          empty: listings.length === 0 && programmes.length === 0
        };
      }
    })
  };
}
