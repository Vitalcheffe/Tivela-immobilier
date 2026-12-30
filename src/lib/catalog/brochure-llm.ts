import { generateObject } from 'ai';
import { BrochureExtractionSchema, type BrochureExtraction } from './brochure-schema';
import { extractBrochureHeuristically, mergeExtractions } from './brochure-heuristic';

const MODEL = process.env.CATALOG_LLM_MODEL || 'openai/gpt-4o-mini';

export async function extractBrochureWithLlm(text: string): Promise<{ extraction: BrochureExtraction; engine: 'llm' | 'heuristic' }> {
  const fallback = extractBrochureHeuristically(text);
  if (!text.trim()) return { extraction: fallback, engine: 'heuristic' };

  try {
    const { object } = await generateObject({
      model: MODEL,
      schema: BrochureExtractionSchema,
      prompt: [
        'Tu extrais un programme immobilier neuf depuis une brochure PDF.',
        'N’invente aucun prix, aucune surface, aucune date. Laisse null si absent.',
        'confidence est un score 0-1 par champ.',
        'Réponds uniquement avec l’objet demandé.',
        '',
        text.slice(0, 24_000)
      ].join('\n')
    });
    return { extraction: mergeExtractions(object, fallback), engine: 'llm' };
  } catch (error) {
    console.error('[brochure-llm]', error);
    return { extraction: fallback, engine: 'heuristic' };
  }
}
