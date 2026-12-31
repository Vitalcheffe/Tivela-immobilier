/** Modèle Gateway déjà utilisé en production (brochure / recherche). */
export const ASSISTANT_MODEL =
  process.env.ASSISTANT_LLM_MODEL || process.env.CATALOG_LLM_MODEL || 'openai/gpt-4o-mini';

export function gatewayAvailable(): boolean {
  return Boolean(
    process.env.AI_GATEWAY_API_KEY ||
      process.env.VERCEL_OIDC_TOKEN ||
      process.env.VERCEL ||
      process.env.OPENAI_API_KEY
  );
}
