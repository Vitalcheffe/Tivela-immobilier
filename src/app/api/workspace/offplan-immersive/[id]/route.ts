import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/data';
import { jsonError, readJsonBody, resolveActor } from '@/lib/rbac-auth';
import { isAllowedTourUrl, isSafeMediaUrl, sanitizeBrandAccent } from '@/features/offplan-immersive/tours';
import { isUsablePolygon, parsePolygon } from '@/features/offplan-immersive/polygon';
import { asLotStatus, optionExpiryIso } from '@/features/offplan-immersive/status';
import { loadDeskImmersive, loadOwnedProject, syncLotsFromUnits, syncUnitsJsonFromLots } from '@/features/offplan-immersive/store';
import { parseLotsCsv } from '@/features/catalogue/csv-lots';
import { notifyProgressWatchers } from '@/features/offplan-immersive/notify-progress';
import { pushNotification } from '@/lib/notifications';
import { ensurePaymentSteps } from '@/features/developer/payments';

export const runtime = 'nodejs';

async function requireDeveloper(req: Request) {
  const actor = await resolveActor(req);
  if (!actor) return { error: jsonError('unauthorized', 401) };
  if (actor.role !== 'developer') return { error: jsonError('forbidden', 403) };
  const admin = getSupabaseAdmin();
  if (!admin) return { error: jsonError('store_unavailable', 503) };
  return { actor, admin };
}

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const gate = await requireDeveloper(req);
  if ('error' in gate) return gate.error;
  const { id } = await params;
  const payload = await loadDeskImmersive(gate.admin, id, gate.actor.userId);
  if (!payload) return jsonError('not_found', 404);
  return NextResponse.json(payload);
}

const PatchSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('brand'),
    brand_accent: z.string().max(16).optional(),
    brand_logo_url: z.string().max(500).optional().nullable(),
    minisite_enabled: z.boolean().optional(),
    minisite_headline_fr: z.string().max(180).optional().nullable(),
    minisite_headline_en: z.string().max(180).optional().nullable(),
    minisite_headline_ar: z.string().max(180).optional().nullable(),
    reservation_deposit: z.number().positive().max(10_000_000).optional().nullable(),
    reservation_currency: z.enum(['MAD', 'AED', 'EUR']).optional().nullable(),
    hero_video_url: z.string().max(500).optional().nullable(),
    hero_video_poster: z.string().max(500).optional().nullable()
  }),
  z.object({
    action: z.literal('lot'),
    lotId: z.string().uuid().optional(),
    code: z.string().trim().min(1).max(40),
    status: z.enum(['disponible', 'optionne', 'reserve', 'vendu']).optional(),
    surface: z.number().positive().max(20000).optional().nullable(),
    price: z.number().positive().optional().nullable(),
    bedrooms: z.number().int().min(0).max(12).optional().nullable(),
    orientation: z.string().max(40).optional().nullable(),
    floor_label: z.string().max(40).optional().nullable(),
    plan_image_url: z.string().max(500).optional().nullable(),
    stack: z.string().max(40).optional().nullable(),
    view_label: z.string().max(80).optional().nullable(),
    bathrooms: z.number().int().min(0).max(12).optional().nullable(),
    typology: z.string().max(40).optional().nullable(),
    unit_type_id: z.string().max(40).optional().nullable(),
    balcony_orientation: z.string().max(40).optional().nullable(),
    building_label: z.string().max(80).optional().nullable()
  }),
  z.object({
    action: z.literal('zone'),
    sheetId: z.string().uuid(),
    lotId: z.string().uuid(),
    polygon: z.array(z.object({ x: z.number(), y: z.number() })).min(3).max(40)
  }),
  z.object({
    action: z.literal('delete_zone'),
    zoneId: z.string().uuid()
  }),
  z.object({
    action: z.literal('media'),
    kind: z.enum(['gallery', 'drone_mp4', 'drone_hls', 'photo360', 'tour_iframe', 'poster']),
    url: z.string().min(4).max(800),
    poster_url: z.string().max(800).optional().nullable(),
    title_fr: z.string().max(120).optional(),
    title_en: z.string().max(120).optional(),
    title_ar: z.string().max(120).optional(),
    room_category: z.string().max(40).optional().nullable()
  }),
  z.object({
    action: z.literal('progress'),
    dated_on: z.string().max(12),
    progress_pct: z.number().int().min(0).max(100),
    note_fr: z.string().max(600).optional().nullable(),
    note_en: z.string().max(600).optional().nullable(),
    note_ar: z.string().max(600).optional().nullable(),
    photos: z.array(z.string().max(500)).max(8).optional()
  }),
  z.object({
    action: z.literal('document'),
    kind: z.enum(['brochure', 'plans', 'contract', 'permit', 'other']),
    title_fr: z.string().max(120),
    title_en: z.string().max(120).optional(),
    title_ar: z.string().max(120).optional(),
    storage_path: z.string().max(400).optional().nullable(),
    public_url: z.string().max(500).optional().nullable()
  }),
  z.object({
    action: z.literal('reservation'),
    reservationId: z.string().uuid(),
    decision: z.enum(['option_48h', 'confirmed', 'rejected', 'cancelled'])
  }),
  z.object({
    action: z.literal('sync_units')
  }),
  z.object({
    action: z.literal('catalogue'),
    title_fr: z.string().max(160).optional(),
    title_en: z.string().max(160).optional(),
    title_ar: z.string().max(160).optional(),
    description_fr: z.string().max(4000).optional().nullable(),
    description_en: z.string().max(4000).optional().nullable(),
    description_ar: z.string().max(4000).optional().nullable(),
    lat: z.number().min(-90).max(90).optional().nullable(),
    lng: z.number().min(-180).max(180).optional().nullable(),
    developer_slug: z.string().max(80).optional().nullable(),
    handover_date: z.string().max(12).optional().nullable(),
    escrow_account: z.string().max(120).optional().nullable(),
    rera_permit: z.string().max(80).optional().nullable(),
    oqood_ref: z.string().max(80).optional().nullable(),
    title_reference: z.string().max(80).optional().nullable(),
    building_permit: z.string().max(80).optional().nullable(),
    amenities_fr: z.array(z.string().max(80)).max(40).optional(),
    amenities_en: z.array(z.string().max(80)).max(40).optional(),
    amenities_ar: z.array(z.string().max(80)).max(40).optional(),
    payment_plan: z
      .array(
        z.object({
          label_fr: z.string().max(80),
          label_en: z.string().max(80),
          label_ar: z.string().max(80),
          pct: z.number().min(0).max(100)
        })
      )
      .max(12)
      .optional(),
    faq: z
      .array(
        z.object({
          q_fr: z.string().max(240),
          q_en: z.string().max(240),
          q_ar: z.string().max(240),
          a_fr: z.string().max(800),
          a_en: z.string().max(800),
          a_ar: z.string().max(800)
        })
      )
      .max(20)
      .optional(),
    unit_types: z.array(z.record(z.unknown())).max(40).optional()
  }),
  z.object({
    action: z.literal('lots_csv'),
    csv: z.string().min(4).max(200_000)
  }),
  z.object({
    action: z.literal('hotspot'),
    sheetId: z.string().uuid(),
    kind: z.enum(['building', 'phase', 'amenity']),
    label_fr: z.string().max(80),
    label_en: z.string().max(80).optional(),
    label_ar: z.string().max(80).optional(),
    polygon: z.array(z.object({ x: z.number(), y: z.number() })).min(3).max(40),
    target_sheet_id: z.string().uuid().optional().nullable(),
    target_floor_label: z.string().max(40).optional().nullable(),
    building_label: z.string().max(80).optional().nullable()
  }),
  z.object({
    action: z.literal('rooms'),
    sheetId: z.string().uuid(),
    rooms: z
      .array(
        z.object({
          id: z.string().max(40),
          label_fr: z.string().max(80),
          label_en: z.string().max(80),
          label_ar: z.string().max(80),
          surface: z.number().positive().max(2000).nullable(),
          x: z.number().min(0).max(1),
          y: z.number().min(0).max(1)
        })
      )
      .max(40),
    furniture_url: z.string().max(500).optional().nullable(),
    north_deg: z.number().min(0).max(360).optional().nullable(),
    pdf_url: z.string().max(500).optional().nullable()
  })
]);

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const gate = await requireDeveloper(req);
  if ('error' in gate) return gate.error;
  const { id } = await params;
  const owned = await loadOwnedProject(gate.admin, id, gate.actor.userId);
  if (!owned) return jsonError('not_found', 404);
  const parsedBody = await readJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;
  const parsed = PatchSchema.safeParse(parsedBody.body);
  if (!parsed.success) return jsonError('invalid_body', 400);
  const body = parsed.data;

  if (body.action === 'sync_units') {
    const { data } = await gate.admin.from('developer_projects').select('id, units, currency, country').eq('id', id).maybeSingle();
    if (data) await syncLotsFromUnits(gate.admin, data);
    return NextResponse.json({ ok: true });
  }

  if (body.action === 'brand') {
    const patch: Record<string, unknown> = {};
    if (body.brand_accent !== undefined) patch.brand_accent = sanitizeBrandAccent(body.brand_accent);
    if (body.brand_logo_url !== undefined) patch.brand_logo_url = body.brand_logo_url;
    if (body.minisite_enabled !== undefined) patch.minisite_enabled = body.minisite_enabled;
    if (body.minisite_headline_fr !== undefined) patch.minisite_headline_fr = body.minisite_headline_fr;
    if (body.minisite_headline_en !== undefined) patch.minisite_headline_en = body.minisite_headline_en;
    if (body.minisite_headline_ar !== undefined) patch.minisite_headline_ar = body.minisite_headline_ar;
    if (body.reservation_deposit !== undefined) patch.reservation_deposit = body.reservation_deposit;
    if (body.reservation_currency !== undefined) patch.reservation_currency = body.reservation_currency;
    if (body.hero_video_url !== undefined) patch.hero_video_url = body.hero_video_url;
    if (body.hero_video_poster !== undefined) patch.hero_video_poster = body.hero_video_poster;
    const updated = await gate.admin.from('developer_projects').update(patch).eq('id', id);
    if (updated.error) return jsonError('server_error', 500);
    return NextResponse.json({ ok: true });
  }

  if (body.action === 'lot') {
    const row = {
      project_id: id,
      code: body.code,
      status: asLotStatus(body.status),
      surface: body.surface ?? null,
      price: body.price ?? null,
      bedrooms: body.bedrooms ?? null,
      orientation: body.orientation ?? null,
      floor_label: body.floor_label ?? null,
      plan_image_url: body.plan_image_url ?? null,
      stack: body.stack ?? null,
      view_label: body.view_label ?? null,
      bathrooms: body.bathrooms ?? null,
      typology: body.typology ?? null,
      unit_type_id: body.unit_type_id ?? null,
      balcony_orientation: body.balcony_orientation ?? null,
      building_label: body.building_label ?? null,
      currency: owned.currency || (owned.country === 'AE' ? 'AED' : 'MAD')
    };
    if (body.lotId) {
      const updated = await gate.admin.from('programme_lots').update(row).eq('id', body.lotId).eq('project_id', id);
      if (updated.error) return jsonError('server_error', 500);
    } else {
      const inserted = await gate.admin.from('programme_lots').upsert(row, { onConflict: 'project_id,code' });
      if (inserted.error) return jsonError('server_error', 500);
    }
    await syncUnitsJsonFromLots(gate.admin, id);
    return NextResponse.json({ ok: true });
  }

  if (body.action === 'zone') {
    const polygon = parsePolygon(body.polygon);
    if (!isUsablePolygon(polygon)) return jsonError('invalid_body', 400);
    const sheet = await gate.admin.from('programme_plan_sheets').select('id, project_id').eq('id', body.sheetId).maybeSingle();
    const lot = await gate.admin.from('programme_lots').select('id, project_id').eq('id', body.lotId).maybeSingle();
    if (!sheet.data || sheet.data.project_id !== id || !lot.data || lot.data.project_id !== id) return jsonError('not_found', 404);
    const upserted = await gate.admin
      .from('programme_plan_zones')
      .upsert({ sheet_id: body.sheetId, lot_id: body.lotId, polygon }, { onConflict: 'sheet_id,lot_id' });
    if (upserted.error) return jsonError('server_error', 500);
    return NextResponse.json({ ok: true });
  }

  if (body.action === 'delete_zone') {
    await gate.admin.from('programme_plan_zones').delete().eq('id', body.zoneId);
    return NextResponse.json({ ok: true });
  }

  if (body.action === 'media') {
    if (body.kind === 'tour_iframe' && !isAllowedTourUrl(body.url)) return jsonError('invalid_body', 400);
    if (body.kind !== 'tour_iframe' && !isSafeMediaUrl(body.url)) return jsonError('invalid_body', 400);
    const inserted = await gate.admin.from('programme_media').insert({
      project_id: id,
      kind: body.kind,
      url: body.url,
      poster_url: body.poster_url ?? null,
      title_fr: body.title_fr ?? '',
      title_en: body.title_en ?? body.title_fr ?? '',
      title_ar: body.title_ar ?? body.title_fr ?? '',
      room_category: body.room_category ?? null
    });
    if (inserted.error) return jsonError('server_error', 500);
    if (body.kind === 'drone_mp4' || body.kind === 'drone_hls') {
      await gate.admin
        .from('developer_projects')
        .update({ hero_video_url: body.url, hero_video_poster: body.poster_url ?? null })
        .eq('id', id);
    }
    return NextResponse.json({ ok: true });
  }

  if (body.action === 'progress') {
    const inserted = await gate.admin.from('programme_progress_updates').insert({
      project_id: id,
      dated_on: body.dated_on,
      progress_pct: body.progress_pct,
      note_fr: body.note_fr ?? null,
      note_en: body.note_en ?? null,
      note_ar: body.note_ar ?? null,
      photos: body.photos ?? [],
      created_by: gate.actor.userId
    });
    if (inserted.error) return jsonError('server_error', 500);
    await gate.admin.from('developer_projects').update({ progress_pct: body.progress_pct }).eq('id', id);
    await notifyProgressWatchers(gate.admin, {
      projectId: id,
      slug: owned.slug,
      title: owned.title,
      progressPct: body.progress_pct,
      developerUserId: gate.actor.userId,
      note: body.note_fr ?? null
    });
    return NextResponse.json({ ok: true });
  }

  if (body.action === 'catalogue') {
    const patch: Record<string, unknown> = {};
    const keys = [
      'title_fr',
      'title_en',
      'title_ar',
      'description_fr',
      'description_en',
      'description_ar',
      'lat',
      'lng',
      'developer_slug',
      'handover_date',
      'escrow_account',
      'rera_permit',
      'oqood_ref',
      'title_reference',
      'building_permit',
      'amenities_fr',
      'amenities_en',
      'amenities_ar',
      'payment_plan',
      'faq',
      'unit_types'
    ] as const;
    for (const key of keys) {
      if (body[key] !== undefined) patch[key] = body[key];
    }
    if (body.payment_plan) {
      const total = body.payment_plan.reduce((sum, step) => sum + step.pct, 0);
      if (Math.abs(total - 100) > 0.5) return jsonError('invalid_body', 400);
    }
    if (Object.keys(patch).length) {
      const updated = await gate.admin.from('developer_projects').update(patch).eq('id', id);
      if (updated.error) return jsonError('server_error', 500);
    }
    return NextResponse.json({ ok: true });
  }

  if (body.action === 'lots_csv') {
    const parsedCsv = parseLotsCsv(body.csv);
    if (!parsedCsv.rows.length) return jsonError('invalid_body', 400);
    const currency = owned.currency || (owned.country === 'AE' ? 'AED' : 'MAD');
    const upserted = await gate.admin.from('programme_lots').upsert(
      parsedCsv.rows.map((row, index) => ({
        project_id: id,
        ...row,
        currency,
        sort_order: index
      })),
      { onConflict: 'project_id,code' }
    );
    if (upserted.error) return jsonError('server_error', 500);
    await syncUnitsJsonFromLots(gate.admin, id);
    return NextResponse.json({ ok: true, imported: parsedCsv.rows.length, errors: parsedCsv.errors });
  }

  if (body.action === 'hotspot') {
    const polygon = parsePolygon(body.polygon);
    if (!isUsablePolygon(polygon)) return jsonError('invalid_body', 400);
    const sheet = await gate.admin.from('programme_plan_sheets').select('id, project_id').eq('id', body.sheetId).maybeSingle();
    if (!sheet.data || sheet.data.project_id !== id) return jsonError('not_found', 404);
    const inserted = await gate.admin.from('programme_plan_hotspots').insert({
      sheet_id: body.sheetId,
      kind: body.kind,
      label_fr: body.label_fr,
      label_en: body.label_en ?? body.label_fr,
      label_ar: body.label_ar ?? body.label_fr,
      polygon,
      target_sheet_id: body.target_sheet_id ?? null,
      target_floor_label: body.target_floor_label ?? null,
      building_label: body.building_label ?? body.label_fr
    });
    if (inserted.error) return jsonError('server_error', 500);
    return NextResponse.json({ ok: true });
  }

  if (body.action === 'rooms') {
    const sheet = await gate.admin.from('programme_plan_sheets').select('id, project_id').eq('id', body.sheetId).maybeSingle();
    if (!sheet.data || sheet.data.project_id !== id) return jsonError('not_found', 404);
    const updated = await gate.admin
      .from('programme_plan_sheets')
      .update({
        rooms: body.rooms,
        furniture_url: body.furniture_url ?? null,
        north_deg: body.north_deg ?? null,
        pdf_url: body.pdf_url ?? null
      })
      .eq('id', body.sheetId);
    if (updated.error) return jsonError('server_error', 500);
    return NextResponse.json({ ok: true });
  }

  if (body.action === 'document') {
    const inserted = await gate.admin.from('programme_documents').insert({
      project_id: id,
      kind: body.kind,
      title_fr: body.title_fr,
      title_en: body.title_en ?? body.title_fr,
      title_ar: body.title_ar ?? body.title_fr,
      storage_path: body.storage_path ?? null,
      public_url: body.public_url ?? null,
      gated: true
    });
    if (inserted.error) return jsonError('server_error', 500);
    return NextResponse.json({ ok: true });
  }

  const reservation = await gate.admin
    .from('programme_reservations')
    .select('id, lot_id, status, buyer_email, project_id')
    .eq('id', body.reservationId)
    .maybeSingle();
  if (!reservation.data || reservation.data.project_id !== id) return jsonError('not_found', 404);

  if (body.decision === 'option_48h') {
    await gate.admin
      .from('programme_reservations')
      .update({ status: 'option_48h', option_expires_at: optionExpiryIso() })
      .eq('id', body.reservationId);
    await gate.admin.from('programme_lots').update({ status: 'optionne' }).eq('id', reservation.data.lot_id);
  } else if (body.decision === 'confirmed') {
    await gate.admin.from('programme_reservations').update({ status: 'confirmed' }).eq('id', body.reservationId);
    await gate.admin.from('programme_lots').update({ status: 'reserve' }).eq('id', reservation.data.lot_id);
    // Confirmation → échéancier d'encaissement généré depuis le plan de paiement.
    await ensurePaymentSteps(gate.admin, body.reservationId).catch((error) => console.error('[payment-steps]', error));
  } else {
    await gate.admin.from('programme_reservations').update({ status: body.decision }).eq('id', body.reservationId);
    await gate.admin.from('programme_lots').update({ status: 'disponible' }).eq('id', reservation.data.lot_id);
  }
  await syncUnitsJsonFromLots(gate.admin, id);
  if (reservation.data.buyer_email) {
    await pushNotification({
      userId: gate.actor.userId,
      kind: 'programme_reservation',
      title: `Réservation ${body.decision}`,
      email: reservation.data.buyer_email,
      body: `Votre demande sur ${owned.title} est maintenant : ${body.decision}.`
    });
  }
  return NextResponse.json({ ok: true });
}
