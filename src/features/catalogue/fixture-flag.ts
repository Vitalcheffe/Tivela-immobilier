/**
 * Fixture catalogue — tests et captures locales / preview uniquement.
 * Jamais active en production Vercel, même si le flag est posé.
 */
export function isCatalogueFixtureEnabled(): boolean {
  if (process.env.VERCEL_ENV === 'production') return false;
  return process.env.TIVELA_CATALOGUE_FIXTURE === '1';
}
