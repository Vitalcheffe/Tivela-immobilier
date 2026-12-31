import type { SupabaseClient } from '@supabase/supabase-js';
import sharp from 'sharp';
import { slugifyListing } from '@/lib/listing-workflow';
import { extractBrochureWithLlm } from './brochure-llm';
import type { BrochureExtraction } from './brochure-schema';
import { geocodeAddress } from './geocode';
import { CITY_GPS, MAX_BROCHURE_BYTES, normalizeCity, publicMediaUrl } from './limits';
import { extractPdfContent } from './pdf-extract';
import { prefillImmersiveFromBrochure } from '@/features/offplan-immersive/pdf-prefill';

function paymentPlanOf(extraction: BrochureExtraction) {
  return extraction.payment_plan.map((step) => ({
    label_fr: step.label,
    label_en: step.label,
    label_ar: step.label,
    pct: step.pct
  }));
}

function unitsOf(extraction: BrochureExtraction) {
  if (extraction.typologies.length) {
    return extraction.typologies.map((item, index) => ({
      label: item.label || `Lot ${index + 1}`,
      bedrooms: item.bedrooms ?? 0,
      surface: item.surface_min ?? extraction.surface_min ?? 1,
      price: item.price_from ?? extraction.price_from ?? 1
    }));
  }
  return [
    {
      label: 'Lot 1',
      bedrooms: 0,
      surface: extraction.surface_min ?? 1,
      price: extraction.price_from ?? 1
    }
  ];
}

export async function processBrochureJob(
  admin: SupabaseClient,
  job: { id: string; owner_user_id: string | null; agency_id: string | null; actor_role: string | null; payload: Record<string, unknown> }
): Promise<Record<string, unknown>> {
  const path = String(job.payload.path || '');
  if (!path) throw new Error('missing_path');
  const downloaded = await admin.storage.from('listing-media').download(path);
  if (downloaded.error || !downloaded.data) throw new Error('download_failed');
  const buffer = Buffer.from(await downloaded.data.arrayBuffer());
  if (buffer.length > MAX_BROCHURE_BYTES) throw new Error('file_too_large');
  if (buffer.subarray(0, 4).toString() !== '%PDF') throw new Error('invalid_pdf');

  const pdf = await extractPdfContent(buffer);
  const { extraction, engine } = await extractBrochureWithLlm(pdf.text);
  const city = normalizeCity(extraction.city) ?? 'casablanca';
  const geoCity = CITY_GPS[city];
  const geo = await geocodeAddress({
    address: extraction.address,
    city,
    neighborhood: extraction.neighborhood,
    country: extraction.country ?? geoCity.country
  });

  const owner = job.owner_user_id || 'admin';
  const gallery: Array<{ src: string; alt_fr: string; alt_en: string; alt_ar: string }> = [];
  for (const [index, image] of pdf.images.entries()) {
    try {
      const webp = await sharp(image.bytes).resize({ width: 1920, height: 1920, fit: 'inside', withoutEnlargement: true }).webp({ quality: 78 }).toBuffer();
      const imagePath = `${owner}/brochures/${job.id}/${index + 1}.webp`;
      const uploaded = await admin.storage.from('listing-media').upload(imagePath, webp, { contentType: 'image/webp', upsert: true });
      if (!uploaded.error) {
        const url = publicMediaUrl(imagePath);
        gallery.push({ src: url, alt_fr: extraction.programme_name || 'Programme', alt_en: extraction.programme_name || 'Programme', alt_ar: extraction.programme_name || 'Programme' });
      }
    } catch (error) {
      console.error('[brochure] image', error);
    }
  }

  const title = extraction.programme_name?.trim() || 'Programme à relire';
  const slug = `${slugifyListing(title)}-${Date.now().toString(36)}`;
  const units = unitsOf(extraction);
  const price = extraction.price_from ?? Math.min(...units.map((unit) => unit.price));
  const country = extraction.country ?? geoCity.country;
  const currency = extraction.currency === 'AED' || extraction.currency === 'MAD' ? extraction.currency : geoCity.currency;

  const { data, error } = await admin
    .from('developer_projects')
    .insert({
      developer_user_id: owner,
      agency_id: job.agency_id,
      title,
      title_fr: title,
      title_en: title,
      title_ar: title,
      slug,
      city,
      zone: extraction.neighborhood,
      country,
      address: extraction.address,
      lat: geo?.lat ?? geoCity.lat,
      lng: geo?.lng ?? geoCity.lng,
      units_total: units.length,
      units_available: units.length,
      price_from_mad: country === 'MA' ? price : null,
      price_from_aed: country === 'AE' ? price : null,
      delivery_quarter: extraction.delivery,
      status: 'draft',
      is_demo: false,
      publication_state: 'draft',
      payment_plan: paymentPlanOf(extraction),
      milestones: extraction.delivery ? [{ label: 'Livraison', date: extraction.delivery }] : [],
      units,
      unit_types: extraction.typologies,
      gallery,
      cover_src: gallery[0]?.src ?? null,
      brochure_path: path,
      description_fr: extraction.description_fr,
      description_en: extraction.description_en,
      description_ar: extraction.description_ar,
      developer_name: extraction.developer_name,
      amenities_fr: extraction.amenities,
      amenities_en: extraction.amenities,
      amenities_ar: extraction.amenities,
      currency,
      field_confidence: extraction.confidence,
      extraction_job_id: job.id,
      source: 'pdf'
    })
    .select('id, slug, publication_state')
    .single();
  if (error || !data) throw new Error(error?.message || 'insert_failed');

  try {
    await prefillImmersiveFromBrochure(admin, {
      projectId: data.id,
      units,
      currency,
      country,
      gallery,
      brochurePath: path
    });
  } catch (prefillError) {
    console.error('[brochure] immersive prefill', prefillError);
  }

  return {
    programme_id: data.id,
    slug: data.slug,
    engine,
    pages: pdf.pages,
    images: gallery.length,
    geocode: geo?.source ?? null,
    extraction
  };
}
