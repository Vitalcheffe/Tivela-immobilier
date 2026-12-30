/**
 * Adaptateur off-market — dossiers réels uniquement.
 * Source : table `properties` (status='exception', is_demo=false via
 * getProperties()). Aucun dossier n'est codé en dur : aujourd'hui la base
 * n'en contient aucun, le coffre affiche donc son état vide guidé.
 */

import type { CurrencyCode, Property } from '@/lib/types';
import type { OffMarketLocale } from './locale';

export interface OffMarketDossier {
  id: string;
  slug: string;
  title: Record<OffMarketLocale, string>;
  teaser: Record<OffMarketLocale, string>;
  city: string;
  price: number | null;
  currency: CurrencyCode;
  surfaceMin: number | null;
  surfaceMax: number | null;
}

/** Filtre les biens d'exception réels et les adapte au format du coffre. */
export function exceptionDossiersFrom(properties: Property[]): OffMarketDossier[] {
  return properties
    .filter((property) => property.status === 'exception')
    .map((property) => ({
      id: property.id,
      slug: property.slug,
      title: { fr: property.title_fr, en: property.title_en, ar: property.title_ar },
      teaser: { fr: property.description_fr, en: property.description_en, ar: property.description_ar },
      city: property.city,
      price: property.base_price ?? null,
      currency: property.currency,
      surfaceMin: property.surface_min ?? null,
      surfaceMax: property.surface_max ?? null
    }));
}
