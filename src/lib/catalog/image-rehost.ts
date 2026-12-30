import sharp from 'sharp';
import type { SupabaseClient } from '@supabase/supabase-js';
import { MAX_GALLERY, publicMediaUrl } from './limits';

const MAX_REMOTE_BYTES = 8 * 1024 * 1024;

export async function rehostImageAsWebp(
  admin: SupabaseClient,
  ownerId: string,
  listingId: string,
  sourceUrl: string
): Promise<string | null> {
  try {
    const response = await fetch(sourceUrl, {
      headers: { 'User-Agent': 'TivelaCatalog/1.0 (+https://tivela.ma)' },
      signal: AbortSignal.timeout(12000),
      redirect: 'follow'
    });
    if (!response.ok) return null;
    const bytes = Buffer.from(await response.arrayBuffer());
    if (!bytes.length || bytes.length > MAX_REMOTE_BYTES) return null;
    const webp = await sharp(bytes).rotate().resize({ width: 1920, height: 1920, fit: 'inside', withoutEnlargement: true }).webp({ quality: 78 }).toBuffer();
    const path = `${ownerId}/${listingId}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}.webp`;
    const uploaded = await admin.storage.from('listing-media').upload(path, webp, { contentType: 'image/webp', upsert: false });
    if (uploaded.error) {
      console.error('[rehost]', uploaded.error);
      return null;
    }
    return publicMediaUrl(path);
  } catch (error) {
    console.error('[rehost]', error);
    return null;
  }
}

export async function rehostGallery(
  admin: SupabaseClient,
  ownerId: string,
  listingId: string,
  urls: string[]
): Promise<Array<{ kind: 'photo'; src: string; alt_fr: string; alt_en: string; alt_ar: string }>> {
  const gallery: Array<{ kind: 'photo'; src: string; alt_fr: string; alt_en: string; alt_ar: string }> = [];
  for (const url of urls.slice(0, MAX_GALLERY)) {
    const hosted = url.includes('/storage/v1/object/public/listing-media/')
      ? url
      : await rehostImageAsWebp(admin, ownerId, listingId, url);
    if (!hosted) continue;
    gallery.push({ kind: 'photo', src: hosted, alt_fr: listingId, alt_en: listingId, alt_ar: listingId });
  }
  return gallery;
}
