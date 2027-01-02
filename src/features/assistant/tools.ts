import { tool } from 'ai';
import { z } from 'zod';
import { getDeveloperProjects, getMarketZoneBySlug, getMarketZones, getProperties, getSupabaseAdmin, toZoneMedian } from '@/lib/data';
import { getMarketIntelRows } from '@/features/market-data/load';
import { findZoneByName, marketPricesFor } from './market';
import { saveLead } from '@/lib/leads';
import { blendEstimate } from '@/lib/estimate-comps';
import {
  computeBorrowingCapacity,
  computeMortgage,
  computeNotaryFees,
  computeUaeFees,
  DEFAULT_MORTGAGE_RATE
} from '@/components/simulator/calc';
import { convertAmount } from '@/components/simulator/calc';
import { bookVisit, listOpenSlots } from '@/features/visits/book';
import { buildGuideLink } from './guide';
import { buyerQuizSchema, normalizeBuyerQuiz } from './quiz';
import { createGroundingTools } from './tools-grounding';
import { profileFromResidence, scoreQualification } from './qualify';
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
  const base = {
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
        // L'identifiant de l'agent reste interne : le public ne voit que le créneau.
        const publicSlots = slots.map(({ id, startsAt, endsAt, timezone }) => ({ id, startsAt, endsAt, timezone }));
        return { count: publicSlots.length, slots: publicSlots, empty: publicSlots.length === 0 };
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
        purpose: z.enum(['live', 'invest', 'golden-visa', 'both']).optional(),
        residence: z.enum(['resident', 'mre', 'gulf', 'europe', 'investor']).optional(),
        summary: z.string().min(8).max(500)
      }),
      execute: async (input) => {
        const phone = input.phone ?? ctx.phone ?? null;
        if (!input.email && !phone) return { saved: false, error: 'missing_contact' };
        const scored = scoreQualification({
          budget: input.budget,
          currency: input.currency,
          city: input.city,
          purpose: input.purpose,
          timeline: input.timeline,
          financing: input.financing,
          residence: input.residence,
          listingSlug: input.listingSlug,
          hasContact: true,
          messageCount: 3
        });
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
          lead_score: scored.score,
          signals: scored.signals,
          profile: profileFromResidence(input.residence, input.purpose),
          timeline: input.timeline ?? null,
          financing: input.financing ?? null,
          qualification: {
            purpose: input.purpose ?? null,
            residence: input.residence ?? null,
            city: input.city ?? null,
            band: scored.band
          },
          summary: [
            input.summary,
            input.city ? `ville=${input.city}` : null,
            input.timeline ? `délai=${input.timeline}` : null,
            input.financing ? `financement=${input.financing}` : null,
            input.purpose ? `usage=${input.purpose}` : null,
            input.residence ? `résidence=${input.residence}` : null,
            `score=${scored.score}/${scored.band}`
          ]
            .filter(Boolean)
            .join(' · ')
        });
        return { ...saved, score: scored.score, band: scored.band };
      }
    })
  };

  /* ---------------------------------------------------------------- */
  /* Outils « interface générée » — uniquement sur le site web : la    */
  /* carte WhatsApp n'affiche pas de composants interactifs.           */
  /* ---------------------------------------------------------------- */
  const grounded = { ...base, ...createGroundingTools(ctx) };

  if (ctx.channel !== 'web') return grounded;

  // Sur le web, les écritures (lead, visite) passent par les cartes interactives et
  // leur consentement explicite — jamais par un appel d'outil du modèle. WhatsApp,
  // sans cartes, garde ces outils : le contact y est donné dans la conversation.
  const { bookVisitSlot: _modelBookVisit, createQualifiedLead: _modelLead, ...webTools } = grounded;

  return {
    ...webTools,

    startBuyerQuiz: tool({
      description:
        'Affiche le quiz acheteur interactif (2 à 6 questions à options). Compose des questions ADAPTÉES à la conversation : usage (y vivre/investir), budget, quartier, critères décisifs. Jamais de demande de coordonnées dans le quiz.',
      inputSchema: buyerQuizSchema,
      execute: async (input) => {
        const quiz = normalizeBuyerQuiz(input);
        return quiz ? { ok: true, quiz } : { ok: false, error: 'invalid_quiz' };
      }
    }),

    collectContact: tool({
      description:
        'Affiche la fiche contact sécurisée (nom + email ou WhatsApp) pour recontacter l’utilisateur, enregistrer son profil ou son projet. À utiliser dès qu’un contact est utile ; ne demande jamais ces informations en texte libre.',
      inputSchema: z.object({
        reason: z.string().max(140).optional()
      }),
      execute: async () => ({ shown: true })
    }),

    guideUser: tool({
      description:
        'Emmène l’utilisateur sur la bonne page du site, pré-remplie avec ses critères. Destinations : collection (recherche), programmes (neuf), carte, estimation, simulateur, investir, golden-visa, match, marche, vendre-express.',
      inputSchema: z.object({
        destination: z.enum([
          'collection',
          'programmes',
          'carte',
          'estimation',
          'simulateur',
          'investir',
          'golden-visa',
          'match',
          'marche',
          'vendre-express'
        ]),
        params: z.record(z.string().max(80)).optional()
      }),
      execute: async (input) => {
        const link = buildGuideLink(input.destination, input.params);
        return link ? { ok: true, link } : { ok: false, error: 'unknown_destination' };
      }
    }),

    estimateProperty: tool({
      description:
        'Estime la valeur d’un bien (fourchette basse / médiane / haute au m²) à partir du quartier et de ses caractéristiques. Ce sont des estimations Tivela, pas des annonces.',
      inputSchema: z.object({
        city: z.string().min(2).max(40),
        zone: z.string().min(2).max(60),
        propertyType: z.enum(['apartment', 'villa', 'penthouse', 'terrain']),
        surfaceSqm: z.number().min(15).max(8000),
        condition: z.enum(['to_refresh', 'good', 'renovated', 'new']).optional(),
        askingPrice: z.number().positive().max(1_000_000_000).optional(),
        askingCurrency: z.enum(['MAD', 'AED', 'EUR', 'USD']).optional()
      }),
      execute: async (input) => {
        const zones = (await getMarketZones()).map(toZoneMedian);
        const matched = findZoneByName(zones, input.zone, input.city);
        if (!matched) return { ok: false, error: 'unknown_zone' };
        const row = await getMarketZoneBySlug(matched.slug);
        if (!row) return { ok: false, error: 'unknown_zone' };

        let listings: Array<{
          slug: string;
          city: string;
          neighborhood_slug: string | null;
          category: string;
          base_price: number;
          currency: string;
          surface_min: number;
          surface_max: number;
        }> = [];
        const admin = getSupabaseAdmin();
        if (admin) {
          const { data: rows } = await admin
            .from('properties')
            .select('slug, city, neighborhood_slug, category, base_price, currency, surface_min, surface_max')
            .eq('is_demo', false)
            .eq('listing_state', 'published')
            .eq('city', matched.city)
            .limit(80);
          listings = (rows ?? []) as typeof listings;
        }
        const estimate = blendEstimate(
          {
            city: matched.city,
            zone: matched.slug,
            propertyType: input.propertyType,
            surfaceSqm: input.surfaceSqm,
            condition: input.condition,
            askingPrice: input.askingPrice,
            askingCurrency: input.askingCurrency,
            locale: ctx.locale
          },
          toZoneMedian(row),
          listings
        );
        return { ok: true, estimate };
      }
    }),

    compareListings: tool({
      description:
        'Compare 2 ou 3 biens du catalogue côte à côte (prix, prix au m² estimé, surface, chambres, rendement, ville). Utilise uniquement les slugs réellement apparus dans la conversation.',
      inputSchema: z.object({
        slugs: z.array(z.string().min(1).max(120)).min(2).max(3)
      }),
      execute: async (input) => {
        const all = await getProperties();
        const picked = input.slugs
          .map((slug) => all.find((item) => item.slug === slug))
          .filter((item): item is (typeof all)[number] => Boolean(item))
          .slice(0, 3);
        if (picked.length < 2) return { ok: false, error: 'not_found' };
        const rows = picked.map((item) => {
          const surfaceMid = item.surface_min && item.surface_max ? (item.surface_min + item.surface_max) / 2 : item.surface_min ?? item.surface_max ?? null;
          return {
            slug: item.slug,
            title: ctx.locale === 'ar' ? item.title_ar : ctx.locale === 'en' ? item.title_en : item.title_fr,
            city: item.city,
            category: item.category,
            price: item.base_price,
            currency: item.currency,
            surfaceMin: item.surface_min,
            surfaceMax: item.surface_max,
            bedrooms: item.bedrooms_min,
            yieldPct: item.estimated_yield,
            pricePerSqm: surfaceMid ? Math.round(item.base_price / surfaceMid) : null,
            delivery: item.delivery
          };
        });
        return { ok: true, listings: rows };
      }
    })
  };
}
