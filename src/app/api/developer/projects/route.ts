import { NextResponse } from 'next/server';
import { z } from 'zod';
import { jsonError, readJsonBody, resolveActor } from '@/lib/rbac-auth';
import { hasPermission, PROJECT_STATUSES } from '@/lib/rbac';
import { createDeveloperProject, listDeveloperProjects } from '@/lib/rbac-store';

export const runtime = 'nodejs';

const ALLOWED_CITIES = [
  'Casablanca',
  'Bouskoura',
  'Rabat',
  'Marrakech',
  'Tanger',
  'Agadir',
  'Dubai',
  'Dubaï',
  'Abu Dhabi',
  'Abu-Dhabi',
  'Sharjah',
  'Ajman',
  'Umm Al Quwain',
  'Ras Al Khaimah',
  'Fujairah'
] as const;

const CreateSchema = z.object({
  title: z.string().min(2).max(160),
  slug: z
    .string()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  city: z.string().min(2).max(80),
  zone: z.string().max(120).optional().nullable(),
  country: z.enum(['MA', 'AE']),
  units_total: z.number().int().min(0).max(100000),
  units_available: z.number().int().min(0).max(100000),
  price_from_mad: z.number().min(0).optional().nullable(),
  price_from_aed: z.number().min(0).optional().nullable(),
  delivery_quarter: z.string().max(20).optional().nullable(),
  status: z.enum(PROJECT_STATUSES).default('draft'),
  developer_user_id: z.string().min(1).max(80).optional()
}).refine((v) => v.units_available <= v.units_total, { message: 'invalid_units' });

function canAccessProjects(role: Parameters<typeof hasPermission>[0]): boolean {
  return hasPermission(role, 'developer.projects.view') || role === 'admin';
}

export async function GET(req: Request) {
  try {
    const actor = await resolveActor(req);
    if (!actor) return jsonError('unauthorized', 401);
    if (!canAccessProjects(actor.role)) return jsonError('forbidden', 403);

    const city = new URL(req.url).searchParams.get('city');
    const projects = await listDeveloperProjects(actor, city);
    return NextResponse.json({
      ok: true,
      mode: actor.mode,
      projects
    });
  } catch {
    return jsonError('server_error', 500);
  }
}

export async function POST(req: Request) {
  try {
    const actor = await resolveActor(req);
    if (!actor) return jsonError('unauthorized', 401);
    if (!hasPermission(actor.role, 'developer.projects.manage')) return jsonError('forbidden', 403);

    const parsedBody = await readJsonBody(req);
    if (!parsedBody.ok) return parsedBody.response;
    const parsed = CreateSchema.safeParse(parsedBody.body);
    if (!parsed.success) return jsonError('invalid_body', 400);

    const cityNorm = parsed.data.city.trim();
    const cityOk = ALLOWED_CITIES.some((c) => c.toLowerCase() === cityNorm.toLowerCase());
    if (!cityOk) return jsonError('unsupported_city', 400);

    if (parsed.data.country === 'MA' && parsed.data.price_from_mad == null && parsed.data.price_from_aed == null) {
      return jsonError('missing_price', 400);
    }

    const developerUserId =
      actor.role === 'admin' && parsed.data.developer_user_id
        ? parsed.data.developer_user_id
        : actor.userId;

    const result = await createDeveloperProject({
      developer_user_id: developerUserId,
      title: parsed.data.title,
      slug: parsed.data.slug,
      city: cityNorm === 'Dubaï' ? 'Dubai' : cityNorm === 'Abu-Dhabi' ? 'Abu Dhabi' : cityNorm,
      zone: parsed.data.zone ?? null,
      country: parsed.data.country,
      units_total: parsed.data.units_total,
      units_available: parsed.data.units_available,
      price_from_mad: parsed.data.price_from_mad ?? null,
      price_from_aed: parsed.data.price_from_aed ?? null,
      delivery_quarter: parsed.data.delivery_quarter ?? null,
      status: parsed.data.status
    });

    if (result.error === 'slug_exists') return jsonError('slug_exists', 409);
    if (result.error === 'invalid_units') return jsonError('invalid_units', 400);
    if (result.error || !result.project) return jsonError('create_failed', 500);

    return NextResponse.json({ ok: true, mode: actor.mode, project: result.project }, { status: 201 });
  } catch {
    return jsonError('server_error', 500);
  }
}
