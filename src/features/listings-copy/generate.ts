import { generateText, Output } from 'ai';
import { z } from 'zod';
import { ASSISTANT_MODEL, gatewayAvailable } from '@/features/assistant/model';

const CopySchema = z.object({
  title_fr: z.string().min(4).max(160),
  title_en: z.string().min(4).max(160),
  title_ar: z.string().min(2).max(160),
  description_fr: z.string().min(20).max(4000),
  description_en: z.string().min(20).max(4000),
  description_ar: z.string().min(10).max(4000)
});

export interface ListingFacts {
  title: string;
  description: string;
  city: string;
  category: string;
  price: number;
  currency: string;
  surface: number;
  bedrooms?: number | null;
}

function fallbackCopy(facts: ListingFacts) {
  const base = `${facts.title}. ${facts.description}`.trim();
  return {
    title_fr: facts.title,
    title_en: facts.title,
    title_ar: facts.title,
    description_fr: base,
    description_en: base,
    description_ar: base,
    engine: 'passthrough' as const
  };
}

export async function generateListingCopy(facts: ListingFacts) {
  const fallback = fallbackCopy(facts);
  if (!gatewayAvailable()) return fallback;

  try {
    const { output } = await generateText({
      model: ASSISTANT_MODEL,
      output: Output.object({ schema: CopySchema }),
      prompt: [
        'Rédige une annonce immobilière Tivela puis traduis-la en FR, EN et AR.',
        'Utilise uniquement les faits fournis. N’ajoute aucun prix, aucune surface, aucun équipement absent.',
        'Ton éditorial, phrases courtes, pas de superlatif inventé.',
        JSON.stringify(facts)
      ].join('\n')
    });
    if (!output) return fallback;
    return { ...output, engine: 'llm' as const };
  } catch (error) {
    console.error('[listing-copy]', error);
    return fallback;
  }
}
