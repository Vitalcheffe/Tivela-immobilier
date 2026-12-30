import { z } from 'zod';

export const ConfidenceSchema = z.number().min(0).max(1);

export const TypologySchema = z.object({
  label: z.string().min(1).max(80),
  bedrooms: z.number().int().min(0).max(12).nullable(),
  surface_min: z.number().positive().max(20000).nullable(),
  surface_max: z.number().positive().max(20000).nullable(),
  price_from: z.number().positive().nullable(),
  price_to: z.number().positive().nullable()
});

export const PaymentStepExtractSchema = z.object({
  label: z.string().min(1).max(80),
  pct: z.number().min(0).max(100)
});

export const BrochureExtractionSchema = z.object({
  programme_name: z.string().max(160).nullable(),
  developer_name: z.string().max(160).nullable(),
  city: z.string().max(80).nullable(),
  neighborhood: z.string().max(120).nullable(),
  address: z.string().max(240).nullable(),
  country: z.enum(['MA', 'AE']).nullable(),
  currency: z.enum(['MAD', 'AED', 'EUR', 'USD']).nullable(),
  typologies: z.array(TypologySchema).max(40),
  surface_min: z.number().positive().max(20000).nullable(),
  surface_max: z.number().positive().max(20000).nullable(),
  price_from: z.number().positive().nullable(),
  price_to: z.number().positive().nullable(),
  payment_plan: z.array(PaymentStepExtractSchema).max(12),
  delivery: z.string().max(40).nullable(),
  amenities: z.array(z.string().max(80)).max(40),
  description_fr: z.string().max(4000).nullable(),
  description_en: z.string().max(4000).nullable(),
  description_ar: z.string().max(4000).nullable(),
  confidence: z.record(ConfidenceSchema).default({})
});

export type BrochureExtraction = z.infer<typeof BrochureExtractionSchema>;
export type TypologyExtract = z.infer<typeof TypologySchema>;

export function emptyExtraction(): BrochureExtraction {
  return {
    programme_name: null,
    developer_name: null,
    city: null,
    neighborhood: null,
    address: null,
    country: null,
    currency: null,
    typologies: [],
    surface_min: null,
    surface_max: null,
    price_from: null,
    price_to: null,
    payment_plan: [],
    delivery: null,
    amenities: [],
    description_fr: null,
    description_en: null,
    description_ar: null,
    confidence: {}
  };
}
