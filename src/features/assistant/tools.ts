import { tool } from 'ai';
import { z } from 'zod';
import { getDeveloperProjects, getMarketZones, getProperties, toZoneMedian } from '@/lib/data';
import { getMarketIntelRows } from '@/features/market-data/load';
import { marketPricesFor } from './market';
import { saveLead } from '@/lib/leads';
import {
  computeBorrowingCapacity,
  computeMortgage,
  computeNotaryFees,
  computeUaeFees,
  DEFAULT_MORTGAGE_RATE
} from '@/components/simulator/calc';
import { convertAmount } from '@/components/simulator/calc';
import { bookVisit, listOpenSlots } from '@/features/visits/book';
import type { AssistantLocale } from './language';

export interface AssistantToolContext {
  locale: AssistantLocale;
  channel: 'web' | 'whatsapp';
  sessionKey: string;
  phone?: string | null;
}

function listingCard(property: Awaited<ReturnType<typeof getProperties>>[number], locale: AssistantLocale) {
  const title = locale === 'ar' ? property.title_ar : locale === 'en' ? property.title_en : property.title_fr;
  return {
    slug: property.slug,
    title,
    city: property.city,
    category: property.category,
    price: property.base_price,
    currency: property.currency,
    surfaceMin: property.surface_min,
    surfaceMax: property.surface_max,
    bedrooms: property.bedrooms_min,
    yieldPct: property.estimated_yield,
    delivery: property.delivery
  };
}

export function createAssistantTools(ctx: AssistantToolContext) {
  return {
    searchListings: tool({
      description: 'Cherche uniquement les biens publiés du catalogue Tivela. N’invente aucun résultat.',
      inputSchema: z.object({
        city: z.string().max(40).optional(),
        category: z.enum(['villa', 'penthouse', 'terrain', 'off_plan']).optional(),
        maxPrice: z.number().positive().optional(),
        currency: z.enum(['MAD', 'AED', 'EUR', 'USD']).optional(),
        query: z.string().max(120).optional()
      }),
      execute: async (input) => {
        const all = await getProperties();
        const q = input.query?.toLowerCase();
        const rows = all
          .filter((item) => (input.city ? item.city === input.city.toLowerCase() : true))
          .filter((item) => (input.category ? item.category === input.category : true))
          .filter((item) => {
            if (!input.maxPrice) return true;
            const price = input.currency ? convertAmount(item.base_price, item.currency, input.currency) : item.base_price;
            return price <= input.maxPrice;
          })
          .filter((item) =>
            q
              ? `${item.title_fr} ${item.title_en} ${item.city} ${item.neighborhood_slug}`.toLowerCase().includes(q)
              : true
          )
          .slice(0, 6)
          .map((item) => listingCard(item, ctx.locale));
        return { count: rows.length, listings: rows, empty: rows.length === 0 };
      }
    }),

    searchProgrammes: tool({
      description: 'Cherche uniquement les programmes neufs publiés.',
      inputSchema: z.object({
        city: z.string().max(40).optional(),
        maxPrice: z.number().positive().optional()
      }),
      execute: async (input) => {
        const all = await getDeveloperProjects();
        const rows = all
          .filter((item) => (input.city ? item.city === input.city.toLowerCase() : true))
          .filter((item) => {
            if (!input.maxPrice) return true;
            const price = item.price_from_mad ?? item.price_from_aed ?? null;
            return price == null ? true : price <= input.maxPrice;
          })
          .slice(0, 6)
          .map((item) => ({
            slug: item.slug,
            title: ctx.locale === 'ar' ? item.title_ar || item.title : ctx.locale === 'en' ? item.title_en || item.title : item.title_fr || item.title,
            city: item.city,
            country: item.country,
            priceFromMad: item.price_from_mad,
            priceFromAed: item.price_from_aed,
            delivery: item.delivery_quarter,
            unitsAvailable: item.units_available
          }));
        return { count: rows.length, programmes: rows, empty: rows.length === 0 };
      }
    }),

    getMarketPrices: tool({
      description:
        'Donne les prix au m² estimés Tivela par quartier (médiane, fourchette, rendement brut, échantillons) et les agrégats publics du marché. À utiliser pour toute question de prix, de rendement ou de quartier. Ce sont des estimations, pas des annonces.',
      inputSchema: z.object({
        city: z.string().max(40).optional(),
        zone: z.string().max(60).optional(),
        country: z.enum(['MA', 'AE']).optional()
      }),
      execute: async (input) => {
        const [zoneRows, intel] = await Promise.all([getMarketZones().then((rows) => rows.map(toZoneMedian)), getMarketIntelRows()]);
        return marketPricesFor(zoneRows, intel, input, ctx.locale);
      }
    }),

    simulatePurchase: tool({
      description: 'Calcule frais et mensualité avec le simulateur Tivela. Chiffres indicatifs uniquement.',
      inputSchema: z.object({
        price: z.number().positive(),
        currency: z.enum(['MAD', 'AED']),
        downPct: z.number().min(0).max(95).default(20),
        years: z.number().min(1).max(30).default(20),
        ratePct: z.number().min(0).max(20).optional()
      }),
      execute: async (input) => {
        const rate = input.ratePct ?? DEFAULT_MORTGAGE_RATE;
        if (input.currency === 'MAD') {
          const fees = computeNotaryFees(input.price);
          const mortgage = computeMortgage(input.price, input.downPct, rate, input.years);
          return { market: 'MA', indicative: true, fees, mortgage };
        }
        const fees = computeUaeFees('dubai', input.price);
        const mortgage = computeMortgage(input.price, input.downPct, rate, input.years);
        return { market: 'AE', indicative: true, fees, mortgage };
      }
    }),

    checkEligibility: tool({
      description: 'Estime l’éligibilité crédit Maroc (33 %) ou Golden Visa Dubaï à partir des seuils publiés du simulateur.',
      inputSchema: z.object({
        monthlyNetIncome: z.number().positive().optional(),
        price: z.number().positive().optional(),
        currency: z.enum(['MAD', 'AED']).optional(),
        years: z.number().min(1).max(30).default(20),
        downPct: z.number().min(0).max(95).default(20)
      }),
      execute: async (input) => {
        const capacity = input.monthlyNetIncome
          ? computeBorrowingCapacity(input.monthlyNetIncome, DEFAULT_MORTGAGE_RATE, input.years, input.downPct)
          : null;
        const visa =
          input.price && input.currency === 'AED'
            ? computeUaeFees('dubai', input.price)
            : input.price && input.currency === 'MAD'
              ? computeUaeFees('dubai', convertAmount(input.price, 'MAD', 'AED'))
              : null;
        return {
          indicative: true,
          moroccoDebtRatio: 0.33,
          capacity,
          goldenVisa:
            visa == null
              ? null
              : {
                  eligible: visa.goldenVisaEligible,
                  gapAed: visa.goldenVisaGap,
                  note: 'Seuil simulateur AED 2 000 000. Ce n’est pas une décision d’autorité.'
                }
        };
      }
    }),

    listVisitSlots: tool({
      description: 'Liste les créneaux de visite réellement publiés par les agents. Aucun créneau inventé.',
      inputSchema: z.object({
        listingSlug: z.string().max(120).optional()
      }),
      execute: async (input) => {
        const slots = await listOpenSlots(input.listingSlug);
        return { count: slots.length, slots, empty: slots.length === 0 };
      }
    }),

    bookVisitSlot: tool({
      description: 'Réserve un créneau existant. Exige nom et email ou téléphone.',
      inputSchema: z.object({
        slotId: z.string().uuid(),
        listingSlug: z.string().max(120).optional(),
        name: z.string().min(2).max(120),
        email: z.string().email().optional(),
        phone: z.string().min(6).max(30).optional()
      }),
      execute: async (input) => {
        return bookVisit({
          slotId: input.slotId,
          listingSlug: input.listingSlug,
          name: input.name,
          email: input.email,
          phone: input.phone ?? ctx.phone,
          locale: ctx.locale
        });
      }
    }),

    createQualifiedLead: tool({
      description: 'Crée un lead routé avec résumé. Exige un contact réel fourni par l’utilisateur.',
      inputSchema: z.object({
        name: z.string().min(2).max(120),
        email: z.string().email().optional(),
        phone: z.string().min(6).max(30).optional(),
        budget: z.number().positive().optional(),
        currency: z.enum(['MAD', 'AED', 'EUR', 'USD']).optional(),
        timeline: z.enum(['immediate', '6m', '12m', 'exploring']).optional(),
        financing: z.enum(['cash', 'mortgage', 'unknown']).optional(),
        city: z.string().max(40).optional(),
        listingSlug: z.string().max(120).optional(),
        summary: z.string().min(8).max(500)
      }),
      execute: async (input) => {
        const phone = input.phone ?? ctx.phone ?? null;
        if (!input.email && !phone) return { saved: false, error: 'missing_contact' };
        const saved = await saveLead({
          name: input.name,
          email: input.email,
          phone,
          budget: input.budget ?? null,
          currency: input.currency ?? null,
          interest: input.summary,
          interest_property: input.listingSlug ?? null,
          source: ctx.channel === 'whatsapp' ? 'whatsapp' : 'assistant',
          language: ctx.locale,
          summary: [
            input.summary,
            input.city ? `ville=${input.city}` : null,
            input.timeline ? `délai=${input.timeline}` : null,
            input.financing ? `financement=${input.financing}` : null
          ]
            .filter(Boolean)
            .join(' · ')
        });
        return saved;
      }
    })
  };
}
