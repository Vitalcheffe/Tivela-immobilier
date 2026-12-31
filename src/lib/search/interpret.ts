import { generateObject } from 'ai';
import { z } from 'zod';
import { parseSearchQuery, type ParsedSearch, type SearchZoneRef } from './parse-query';

const MODEL = process.env.SEARCH_LLM_MODEL || process.env.CATALOG_LLM_MODEL || 'openai/gpt-4o-mini';

const SearchSchema = z.object({
  city: z.string().nullable(),
  zoneSlug: z.string().nullable(),
  hub: z.enum(['MA', 'AE']).nullable(),
  type: z.enum(['villa', 'apartment', 'penthouse', 'terrain']).nullable(),
  bedrooms: z.number().int().min(0).max(12).nullable(),
  budget: z.number().positive().nullable(),
  currency: z.enum(['MAD', 'AED', 'EUR', 'USD']).nullable(),
  minYield: z.number().min(0).max(30).nullable(),
  offPlan: z.boolean().nullable()
});

export type InterpretedSearch = ParsedSearch & { offPlan?: boolean; engine: 'llm' | 'rules' };

function fromRules(query: string, zones: SearchZoneRef[]): InterpretedSearch {
  return { ...parseSearchQuery(query, zones), engine: 'rules' };
}

export async function interpretSearchQuery(query: string, zones: SearchZoneRef[]): Promise<InterpretedSearch> {
  const fallback = fromRules(query, zones);
  if (!query.trim()) return fallback;
  if (!process.env.AI_GATEWAY_API_KEY && !process.env.OPENAI_API_KEY) return fallback;

  try {
    const { object } = await generateObject({
      model: MODEL,
      schema: SearchSchema,
      prompt: [
        'Tu convertis une recherche immobilière en filtres. N’invente aucune zone absente de la liste.',
        'Si un champ est inconnu, mets null.',
        `Requête : ${query}`,
        `Zones publiées : ${zones.map((zone) => `${zone.slug}|${zone.city}|${zone.country}|${zone.names.join('/')}`).join(' ; ')}`
      ].join('\n')
    });

    const zone = zones.find((item) => item.slug === object.zoneSlug);
    return {
      raw: query,
      city: object.city ?? zone?.city ?? fallback.city,
      zoneSlug: zone?.slug ?? fallback.zoneSlug,
      hub: object.hub ?? zone?.country ?? fallback.hub,
      type: object.type ?? fallback.type,
      bedrooms: object.bedrooms ?? fallback.bedrooms,
      budget: object.budget ?? fallback.budget,
      currency: object.currency ?? fallback.currency,
      minYield: object.minYield ?? fallback.minYield,
      offPlan: object.offPlan ?? undefined,
      engine: 'llm'
    };
  } catch (error) {
    console.error('[search-interpret]', error);
    return fallback;
  }
}
