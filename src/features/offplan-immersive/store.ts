import type { SupabaseClient } from '@supabase/supabase-js';
import { paymentsEnabled } from '@/lib/billing';
import { parsePolygon } from './polygon';
import { asLotStatus, isOptionExpired } from './status';
import type {
  ImmersiveDeskPayload,
  ImmersiveProject,
  ImmersivePublicPayload,
  PlanSheet,
  PlanZone,
  ProgrammeDocumentPublic,
  ProgrammeLot,
  ProgrammeMediaItem,
  ProgressUpdate
} from './types';

const PROJECT_COLUMNS =
  'id, slug, title, title_fr, title_en, title_ar, developer_name, city, zone, country, currency, cover_src, brand_accent, brand_logo_url, minisite_enabled, minisite_headline_fr, minisite_headline_en, minisite_headline_ar, reservation_deposit, reservation_currency, progress_pct, brochure_path, brochure_url, hero_video_url, hero_video_poster, publication_state, status, developer_user_id, units, gallery, floor_plans, is_demo';

function missing(message: string | undefined): boolean {
  return Boolean(message && /programme_|schema cache|does not exist|column/i.test(message));
}

function asProject(row: Record<string, unknown>): ImmersiveProject {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title ?? ''),
    title_fr: (row.title_fr as string | null) ?? null,
    title_en: (row.title_en as string | null) ?? null,
    title_ar: (row.title_ar as string | null) ?? null,
    developer_name: (row.developer_name as string | null) ?? null,
    city: String(row.city ?? ''),
    zone: (row.zone as string | null) ?? null,
    country: String(row.country ?? 'MA'),
    currency: (row.currency as string | null) ?? null,
    cover_src: (row.cover_src as string | null) ?? null,
    brand_accent: (row.brand_accent as string | null) ?? null,
    brand_logo_url: (row.brand_logo_url as string | null) ?? null,
    minisite_enabled: row.minisite_enabled !== false,
    minisite_headline_fr: (row.minisite_headline_fr as string | null) ?? null,
    minisite_headline_en: (row.minisite_headline_en as string | null) ?? null,
    minisite_headline_ar: (row.minisite_headline_ar as string | null) ?? null,
    reservation_deposit: row.reservation_deposit == null ? null : Number(row.reservation_deposit),
    reservation_currency: (row.reservation_currency as string | null) ?? null,
    progress_pct: row.progress_pct == null ? null : Number(row.progress_pct),
    brochure_path: (row.brochure_path as string | null) ?? null,
    brochure_url: (row.brochure_url as string | null) ?? null,
    hero_video_url: (row.hero_video_url as string | null) ?? null,
    hero_video_poster: (row.hero_video_poster as string | null) ?? null,
    publication_state: String(row.publication_state ?? ''),
    status: String(row.status ?? ''),
    developer_user_id: String(row.developer_user_id ?? '')
  };
}

function asLot(row: Record<string, unknown>): ProgrammeLot {
  return {
    id: String(row.id),
    project_id: String(row.project_id),
    code: String(row.code),
    status: asLotStatus(row.status),
    surface: row.surface == null ? null : Number(row.surface),
    price: row.price == null ? null : Number(row.price),
    currency: (row.currency as string | null) ?? null,
    bedrooms: row.bedrooms == null ? null : Number(row.bedrooms),
    orientation: (row.orientation as string | null) ?? null,
    floor_label: (row.floor_label as string | null) ?? null,
    plan_image_url: (row.plan_image_url as string | null) ?? null,
    typology: (row.typology as string | null) ?? null,
    stack: (row.stack as string | null) ?? null,
    view_label: (row.view_label as string | null) ?? null,
    bathrooms: row.bathrooms == null ? null : Number(row.bathrooms),
    unit_type_id: (row.unit_type_id as string | null) ?? null,
    balcony_orientation: (row.balcony_orientation as string | null) ?? null,
    building_label: (row.building_label as string | null) ?? null
  };
}

export async function expireProgrammeOptions(admin: SupabaseClient, projectId?: string): Promise<number> {
  let query = admin
    .from('programme_reservations')
    .select('id, lot_id, option_expires_at')
    .eq('status', 'option_48h');
  if (projectId) query = query.eq('project_id', projectId);
  const { data, error } = await query;
  if (error || !data) return 0;
  const expired = data.filter((row) => isOptionExpired(row.option_expires_at as string | null));
  for (const row of expired) {
    await admin.from('programme_reservations').update({ status: 'expired' }).eq('id', row.id);
    await admin.from('programme_lots').update({ status: 'disponible' }).eq('id', row.lot_id).eq('status', 'optionne');
  }
  return expired.length;
}

export async function syncLotsFromUnits(
  admin: SupabaseClient,
  project: { id: string; units?: unknown; currency?: string | null; country?: string }
): Promise<void> {
  const { count } = await admin.from('programme_lots').select('id', { count: 'exact', head: true }).eq('project_id', project.id);
  if ((count ?? 0) > 0) return;
  const units = Array.isArray(project.units) ? project.units : [];
  if (!units.length) return;
  const currency = project.currency || (project.country === 'AE' ? 'AED' : 'MAD');
  const rows = units.flatMap((item, index) => {
    if (!item || typeof item !== 'object') return [];
    const unit = item as Record<string, unknown>;
    const code = String(unit.label ?? unit.code ?? `L${index + 1}`).slice(0, 40);
    if (!code) return [];
    return [
      {
        project_id: project.id,
        code,
        status: asLotStatus(unit.status),
        surface: Number(unit.surface ?? unit.surfaceSqm ?? 0) || null,
        price: Number(unit.price ?? unit.priceNative ?? 0) || null,
        currency,
        bedrooms: unit.bedrooms == null ? null : Number(unit.bedrooms),
        orientation: typeof unit.orientation === 'string' ? unit.orientation : null,
        floor_label: typeof unit.floor === 'string' ? unit.floor : typeof unit.floor_label === 'string' ? unit.floor_label : null,
        typology: typeof unit.typology === 'string' ? unit.typology : null,
        sort_order: index
      }
    ];
  });
  if (rows.length) await admin.from('programme_lots').upsert(rows, { onConflict: 'project_id,code' });
}

export async function syncUnitsJsonFromLots(admin: SupabaseClient, projectId: string): Promise<void> {
  const { data } = await admin
    .from('programme_lots')
    .select('code, bedrooms, surface, price, status, orientation, floor_label')
    .eq('project_id', projectId)
    .order('sort_order', { ascending: true });
  if (!data) return;
  const units = data.map((lot) => ({
    label: lot.code,
    bedrooms: lot.bedrooms ?? 0,
    surface: lot.surface ?? 1,
    price: lot.price ?? 1,
    status: lot.status,
    orientation: lot.orientation,
    floor: lot.floor_label
  }));
  const available = data.filter((lot) => lot.status === 'disponible').length;
  await admin
    .from('developer_projects')
    .update({ units, units_total: data.length, units_available: available })
    .eq('id', projectId);
}

async function loadBundle(admin: SupabaseClient, projectRow: Record<string, unknown>, desk: boolean): Promise<ImmersivePublicPayload | ImmersiveDeskPayload> {
  const project = asProject(projectRow);
  await expireProgrammeOptions(admin, project.id);
  await syncLotsFromUnits(admin, {
    id: project.id,
    units: projectRow.units,
    currency: project.currency,
    country: project.country
  });

  const [lotsRes, sheetsRes, mediaRes, progressRes, docsRes] = await Promise.all([
    admin.from('programme_lots').select('*').eq('project_id', project.id).order('sort_order'),
    admin.from('programme_plan_sheets').select('*').eq('project_id', project.id).order('sort_order'),
    admin.from('programme_media').select('*').eq('project_id', project.id).order('sort_order'),
    admin.from('programme_progress_updates').select('*').eq('project_id', project.id).order('dated_on', { ascending: false }),
    admin.from('programme_documents').select('id, kind, title_fr, title_en, title_ar, gated').eq('project_id', project.id)
  ]);

  const sheets = ((sheetsRes.data ?? []) as Record<string, unknown>[]).map(
    (row) =>
      ({
        id: String(row.id),
        project_id: String(row.project_id),
        kind: row.kind === 'floor' ? 'floor' : 'masterplan',
        floor_label: (row.floor_label as string | null) ?? null,
        image_url: String(row.image_url),
        image_width: row.image_width == null ? null : Number(row.image_width),
        image_height: row.image_height == null ? null : Number(row.image_height),
        label_fr: String(row.label_fr ?? ''),
        label_en: String(row.label_en ?? ''),
        label_ar: String(row.label_ar ?? ''),
        sort_order: Number(row.sort_order ?? 0),
        source: String(row.source ?? 'upload'),
        rooms: Array.isArray(row.rooms) ? (row.rooms as PlanSheet['rooms']) : [],
        furniture_url: (row.furniture_url as string | null) ?? null,
        north_deg: row.north_deg == null ? null : Number(row.north_deg),
        pdf_url: (row.pdf_url as string | null) ?? null
      }) satisfies PlanSheet
  );

  const sheetIds = sheets.map((sheet) => sheet.id);
  const zonesRes = sheetIds.length
    ? await admin.from('programme_plan_zones').select('*').in('sheet_id', sheetIds)
    : { data: [] as Record<string, unknown>[] };

  const payload: ImmersivePublicPayload = {
    ok: true,
    project,
    lots: ((lotsRes.data ?? []) as Record<string, unknown>[]).map(asLot),
    sheets,
    zones: ((zonesRes.data ?? []) as Record<string, unknown>[]).map(
      (row) =>
        ({
          id: String(row.id),
          sheet_id: String(row.sheet_id),
          lot_id: String(row.lot_id),
          polygon: parsePolygon(row.polygon)
        }) satisfies PlanZone
    ),
    media: ((mediaRes.data ?? []) as Record<string, unknown>[]).map(
      (row) =>
        ({
          id: String(row.id),
          project_id: String(row.project_id),
          kind: row.kind as ProgrammeMediaItem['kind'],
          url: String(row.url),
          poster_url: (row.poster_url as string | null) ?? null,
          title_fr: String(row.title_fr ?? ''),
          title_en: String(row.title_en ?? ''),
          title_ar: String(row.title_ar ?? ''),
          sort_order: Number(row.sort_order ?? 0),
          room_category: (row.room_category as string | null) ?? null
        }) satisfies ProgrammeMediaItem
    ),
    progress: ((progressRes.data ?? []) as Record<string, unknown>[]).map(
      (row) =>
        ({
          id: String(row.id),
          project_id: String(row.project_id),
          dated_on: String(row.dated_on),
          progress_pct: Number(row.progress_pct ?? 0),
          note_fr: (row.note_fr as string | null) ?? null,
          note_en: (row.note_en as string | null) ?? null,
          note_ar: (row.note_ar as string | null) ?? null,
          photos: Array.isArray(row.photos) ? row.photos.filter((item): item is string => typeof item === 'string') : []
        }) satisfies ProgressUpdate
    ),
    documents: ((docsRes.data ?? []) as Record<string, unknown>[]).map(
      (row) =>
        ({
          id: String(row.id),
          kind: row.kind as ProgrammeDocumentPublic['kind'],
          title_fr: String(row.title_fr ?? ''),
          title_en: String(row.title_en ?? ''),
          title_ar: String(row.title_ar ?? ''),
          gated: row.gated !== false
        }) satisfies ProgrammeDocumentPublic
    ),
    paymentsEnabled: paymentsEnabled()
  };

  if (!desk) return payload;

  const reservations = await admin
    .from('programme_reservations')
    .select('id, lot_id, buyer_name, buyer_email, buyer_phone, status, option_expires_at, payment_status, created_at')
    .eq('project_id', project.id)
    .order('created_at', { ascending: false });
  const lotCode = new Map(payload.lots.map((lot) => [lot.id, lot.code]));
  const deskSheetIds = payload.sheets.map((sheet) => sheet.id);
  const hotspotsRes = deskSheetIds.length
    ? await admin.from('programme_plan_hotspots').select('*').in('sheet_id', deskSheetIds)
    : { data: [] as Record<string, unknown>[] };
  return {
    ...payload,
    hotspots: ((hotspotsRes.data ?? []) as Record<string, unknown>[]).map((row) => ({
      id: String(row.id),
      sheet_id: String(row.sheet_id),
      kind: row.kind === 'phase' || row.kind === 'amenity' ? row.kind : 'building',
      label_fr: String(row.label_fr ?? ''),
      label_en: String(row.label_en ?? ''),
      label_ar: String(row.label_ar ?? ''),
      polygon: parsePolygon(row.polygon),
      target_sheet_id: row.target_sheet_id ? String(row.target_sheet_id) : null,
      target_floor_label: row.target_floor_label ? String(row.target_floor_label) : null
    })),
    reservations: (reservations.data ?? []).map((row) => ({
      id: String(row.id),
      lot_id: String(row.lot_id),
      lot_code: lotCode.get(String(row.lot_id)) ?? null,
      buyer_name: (row.buyer_name as string | null) ?? null,
      buyer_email: (row.buyer_email as string | null) ?? null,
      buyer_phone: (row.buyer_phone as string | null) ?? null,
      status: row.status as ImmersiveDeskPayload['reservations'][number]['status'],
      option_expires_at: (row.option_expires_at as string | null) ?? null,
      payment_status: String(row.payment_status ?? 'not_required'),
      created_at: String(row.created_at)
    }))
  };
}

export async function loadPublicImmersive(admin: SupabaseClient, slug: string): Promise<ImmersivePublicPayload | null> {
  const { fixtureBundle } = await import('@/features/catalogue/fixture');
  const fixture = fixtureBundle(slug);
  if (fixture) return fixture.immersive;
  const published = await admin
    .from('developer_projects')
    .select(PROJECT_COLUMNS)
    .eq('slug', slug)
    .eq('is_demo', false)
    .eq('publication_state', 'published')
    .maybeSingle();
  if (published.error && missing(published.error.message)) return null;
  if (!published.data) return null;
  return loadBundle(admin, published.data as Record<string, unknown>, false) as Promise<ImmersivePublicPayload>;
}

export async function loadDeskImmersive(
  admin: SupabaseClient,
  projectId: string,
  ownerId: string
): Promise<ImmersiveDeskPayload | null> {
  const { data, error } = await admin.from('developer_projects').select(PROJECT_COLUMNS).eq('id', projectId).maybeSingle();
  if (error && missing(error.message)) return null;
  if (!data || data.developer_user_id !== ownerId) return null;
  return loadBundle(admin, data as Record<string, unknown>, true) as Promise<ImmersiveDeskPayload>;
}

export async function loadOwnedProject(admin: SupabaseClient, projectId: string, ownerId: string) {
  const { data } = await admin
    .from('developer_projects')
    .select('id, slug, title, developer_user_id, currency, country, brochure_path, brochure_url')
    .eq('id', projectId)
    .maybeSingle();
  if (!data || data.developer_user_id !== ownerId) return null;
  return data;
}
