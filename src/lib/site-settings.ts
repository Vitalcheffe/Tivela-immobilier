import { unstable_cache } from 'next/cache';
import { getSupabaseAdmin } from '@/lib/data';

/* ------------------------------------------------------------------ */
/* Réglages du site (clé → JSON) modifiables depuis /admin/content.     */
/* Lecture publique mise en cache ; toute écriture admin invalide le   */
/* cache pour que l'accueil change au rechargement suivant.             */
/* ------------------------------------------------------------------ */

export const SITE_SETTINGS_TAG = 'site-settings';

export const SITE_SETTING_KEYS = ['home.hero', 'home.hero.library'] as const;
export type SiteSettingKey = (typeof SITE_SETTING_KEYS)[number];

async function readSettingRaw(key: string): Promise<unknown> {
  const admin = getSupabaseAdmin();
  if (!admin) return null;
  const { data, error } = await admin.from('site_settings').select('value').eq('key', key).maybeSingle();
  if (error) return null;
  return data?.value ?? null;
}

const readSettingCached = unstable_cache(async (key: string) => readSettingRaw(key), ['site-setting'], {
  tags: [SITE_SETTINGS_TAG],
  revalidate: 300
});

/** Valeur publique d'un réglage (`null` si absent ou base indisponible). */
export async function getSiteSetting(key: SiteSettingKey): Promise<unknown> {
  try {
    return await readSettingCached(key);
  } catch {
    return null;
  }
}

/** Écrit un réglage (service role) et renvoie l'ancienne valeur pour le journal. */
export async function writeSiteSetting(key: SiteSettingKey, value: unknown): Promise<{ ok: boolean; previous: unknown; error?: string }> {
  const admin = getSupabaseAdmin();
  if (!admin) return { ok: false, previous: null, error: 'store_unavailable' };
  const { data: previousRow } = await admin.from('site_settings').select('value').eq('key', key).maybeSingle();
  const { error } = await admin
    .from('site_settings')
    .upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: 'key' });
  if (error) return { ok: false, previous: previousRow?.value ?? null, error: error.message };
  return { ok: true, previous: previousRow?.value ?? null };
}
