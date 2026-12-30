import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/data';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { insertDemoProperty, loadAdminProperties, slugify } from '../command-center';

export const runtime = 'nodejs';

const CITY_DEFAULTS: Record<
  string,
  { city: string; lat: number; lng: number; currency: 'MAD' | 'AED'; neighborhoodSlug: string | null }
> = {
  bouskoura: { city: 'casablanca', lat: 33.449, lng: -7.648, currency: 'MAD', neighborhoodSlug: 'bouskoura-golf' },
  anfa: { city: 'casablanca', lat: 33.585, lng: -7.638, currency: 'MAD', neighborhoodSlug: 'anfa-prestige' },
  casablanca: { city: 'casablanca', lat: 33.573, lng: -7.59, currency: 'MAD', neighborhoodSlug: null },
  marrakech: { city: 'marrakech', lat: 31.63, lng: -8.008, currency: 'MAD', neighborhoodSlug: 'palmeraie' },
  dubai: { city: 'dubai', lat: 25.205, lng: 55.271, currency: 'AED', neighborhoodSlug: 'dubai-marina' },
  'abu-dhabi': { city: 'abu-dhabi', lat: 24.454, lng: 54.377, currency: 'AED', neighborhoodSlug: null },
  abudhabi: { city: 'abu-dhabi', lat: 24.454, lng: 54.377, currency: 'AED', neighborhoodSlug: null },
  rak: { city: 'ras-al-khaimah', lat: 25.789, lng: 55.943, currency: 'AED', neighborhoodSlug: null },
  'ras-al-khaimah': { city: 'ras-al-khaimah', lat: 25.789, lng: 55.943, currency: 'AED', neighborhoodSlug: null }
};

const BodySchema = z.object({
  title: z.string().trim().min(3).max(160),
  city: z.string().trim().min(2).max(80),
  neighborhood: z.string().trim().min(2).max(80),
  price: z.number().positive().max(1_000_000_000),
  currency: z.enum(['MAD', 'AED']),
  surface: z.number().int().positive().max(20000),
  bedrooms: z.number().int().min(0).max(30),
  gallery: z.array(z.string().trim().min(4).max(500)).max(16).default([]),
  category: z.enum(['villa', 'penthouse', 'off_plan', 'terrain']).optional()
});

function unauthorized() {
  return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
}

function resolveCity(raw: string) {
  const key = slugify(raw);
  return (
    CITY_DEFAULTS[key] ?? {
      city: key,
      lat: 33.573,
      lng: -7.59,
      currency: 'MAD' as const,
      neighborhoodSlug: null
    }
  );
}

async function resolveNeighborhoodSlug(
  admin: NonNullable<ReturnType<typeof getSupabaseAdmin>>,
  neighborhood: string,
  fallback: string | null
): Promise<string | null> {
  const slug = slugify(neighborhood);
  const safeName = neighborhood.replace(/[%_,.()]/g, ' ').trim();
  const { data } = await admin
    .from('neighborhoods')
    .select('slug, name_fr, name_en')
    .or(`slug.eq.${slug},slug.eq.${fallback ?? slug},name_fr.ilike.%${safeName}%,name_en.ilike.%${safeName}%`)
    .limit(1)
    .maybeSingle();
  if (data?.slug) return data.slug as string;
  if (!fallback) return null;
  const known = await admin.from('neighborhoods').select('slug').eq('slug', fallback).maybeSingle();
  return known.data?.slug ? fallback : null;
}

export async function GET() {
  if (!(await isAdminAuthenticated())) return unauthorized();
  const payload = await loadAdminProperties();
  return NextResponse.json(payload);
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) return unauthorized();

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const parsed = BodySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });

  const input = parsed.data;
  const place = resolveCity(input.city);
  const stamp = Date.now().toString(36);
  const slug = `${slugify(input.title)}-${stamp}`;
  const admin = getSupabaseAdmin();
  if (!admin) {
    insertDemoProperty({
      id: `live-${stamp}`,
      slug,
      title_fr: input.title,
      city: place.city,
      neighborhood_slug: place.neighborhoodSlug,
      base_price: input.price,
      currency: input.currency,
      surface_min: input.surface,
      bedrooms_min: input.bedrooms,
      is_demo: false,
      featured: true
    });
    return NextResponse.json({ ok: true, persisted: false, message: 'demo_mode', id: `live-${stamp}`, slug });
  }

  const neighborhoodSlug = await resolveNeighborhoodSlug(admin, input.neighborhood, place.neighborhoodSlug);
  const gallery = input.gallery
    .filter((src) => /^https?:\/\//i.test(src) || src.startsWith('/'))
    .map((src) => ({
      kind: 'photo' as const,
      src,
      alt_fr: input.title,
      alt_en: input.title,
      alt_ar: input.title
    }));

  const row = {
    id: `live-${stamp}`,
    slug,
    developer_id: null,
    category: input.category ?? (input.bedrooms >= 4 ? 'villa' : 'penthouse'),
    status: 'ready',
    title_fr: input.title,
    title_en: input.title,
    title_ar: input.title,
    description_fr: `${input.title} — ${input.neighborhood}, ${input.city}. Bien réel publié depuis le command center Tivela.`,
    description_en: `${input.title} — ${input.neighborhood}, ${input.city}. Live listing published from the Tivela command center.`,
    description_ar: `${input.title} — ${input.neighborhood}, ${input.city}.`,
    city: place.city,
    neighborhood_slug: neighborhoodSlug,
    base_price: input.price,
    currency: input.currency,
    surface_min: input.surface,
    surface_max: input.surface,
    bedrooms_min: input.bedrooms,
    bedrooms_max: input.bedrooms,
    delivery: 'Disponible',
    estimated_yield: 0,
    payment_plan: [],
    gallery,
    tags_fr: [input.neighborhood, input.city],
    tags_en: [input.neighborhood, input.city],
    tags_ar: [input.neighborhood, input.city],
    lat: place.lat,
    lng: place.lng,
    featured: true,
    is_demo: false
  };

  const { data, error } = await admin.from('properties').insert(row).select('id, slug').single();
  if (error) {
    if (neighborhoodSlug) {
      const retry = await admin
        .from('properties')
        .insert({ ...row, neighborhood_slug: null })
        .select('id, slug')
        .single();
      if (!retry.error && retry.data) {
        return NextResponse.json({ ok: true, persisted: true, id: retry.data.id, slug: retry.data.slug });
      }
    }
    console.error('[admin/properties]', error);
    return NextResponse.json({ error: 'insert_failed' }, { status: 500 });
  }

  return NextResponse.json({ ok: true, persisted: true, id: data.id, slug: data.slug });
}
