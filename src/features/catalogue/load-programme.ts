import { getDeveloperProjectBySlug, getDeveloperProjects, getMarketZones, getSupabase, getSupabaseAdmin, toZoneMedian } from '@/lib/data';
import { toOffPlanProgramme, type OffPlanProgramme } from '@/lib/programmes';
import type { DeveloperProject } from '@/lib/types';
import { loadPublicImmersive } from '@/features/offplan-immersive/store';
import type { ImmersivePublicPayload } from '@/features/offplan-immersive/types';
import type { QuartierPoi } from '@/features/quartiers/poi';
import { fixtureBundle, fixtureDeveloper } from './fixture';
import { isCatalogueFixtureEnabled } from './fixture-flag';
import type { CatalogueProgrammeBundle, DeveloperPublicProfile, PlanHotspot, ProgrammeFaqItem, ProgrammeLegal } from './types';
import { parsePolygon } from '@/features/offplan-immersive/polygon';

function asFaq(value: unknown): ProgrammeFaqItem[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== 'object') return [];
    const row = item as Record<string, unknown>;
    const q_fr = String(row.q_fr ?? row.question_fr ?? row.q ?? '');
    const a_fr = String(row.a_fr ?? row.answer_fr ?? row.a ?? '');
    if (!q_fr || !a_fr) return [];
    return [
      {
        q_fr,
        q_en: String(row.q_en ?? q_fr),
        q_ar: String(row.q_ar ?? q_fr),
        a_fr,
        a_en: String(row.a_en ?? a_fr),
        a_ar: String(row.a_ar ?? a_fr)
      }
    ];
  });
}

function legalOf(project: DeveloperProject): ProgrammeLegal {
  return {
    escrowAccount: project.escrow_account ?? null,
    reraPermit: project.rera_permit ?? null,
    oqoodRef: project.oqood_ref ?? null,
    titleReference: project.title_reference ?? null,
    buildingPermit: project.building_permit ?? null,
    handoverDate: project.handover_date ?? project.delivery_quarter
  };
}

function emptyImmersive(project: DeveloperProject): ImmersivePublicPayload {
  return {
    ok: true,
    project: {
      id: project.id,
      slug: project.slug,
      title: project.title,
      title_fr: project.title_fr ?? null,
      title_en: project.title_en ?? null,
      title_ar: project.title_ar ?? null,
      developer_name: project.developer_name ?? null,
      city: project.city,
      zone: project.zone,
      country: project.country,
      currency: project.currency ?? null,
      cover_src: project.cover_src ?? null,
      brand_accent: project.brand_accent ?? null,
      brand_logo_url: project.brand_logo_url ?? null,
      minisite_enabled: project.minisite_enabled !== false,
      minisite_headline_fr: null,
      minisite_headline_en: null,
      minisite_headline_ar: null,
      reservation_deposit: null,
      reservation_currency: null,
      progress_pct: project.progress_pct ?? null,
      brochure_path: null,
      brochure_url: project.brochure_url ?? null,
      hero_video_url: project.hero_video_url ?? null,
      hero_video_poster: project.hero_video_poster ?? null,
      publication_state: 'published',
      status: project.status ?? 'selling',
      developer_user_id: project.developer_user_id ?? ''
    },
    lots: [],
    sheets: [],
    zones: [],
    media: [],
    progress: [],
    documents: [],
    paymentsEnabled: false
  };
}

async function loadHotspots(projectId: string): Promise<PlanHotspot[]> {
  const admin = getSupabaseAdmin();
  if (!admin) return [];
  const sheets = await admin.from('programme_plan_sheets').select('id').eq('project_id', projectId);
  const ids = (sheets.data ?? []).map((row) => String(row.id));
  if (!ids.length) return [];
  const { data, error } = await admin.from('programme_plan_hotspots').select('*').in('sheet_id', ids).order('sort_order');
  if (error || !data) return [];
  return data.map((row) => ({
    id: String(row.id),
    sheet_id: String(row.sheet_id),
    kind: row.kind === 'phase' || row.kind === 'amenity' ? row.kind : 'building',
    label_fr: String(row.label_fr ?? ''),
    label_en: String(row.label_en ?? ''),
    label_ar: String(row.label_ar ?? ''),
    polygon: parsePolygon(row.polygon),
    target_sheet_id: row.target_sheet_id ? String(row.target_sheet_id) : null,
    target_floor_label: row.target_floor_label ? String(row.target_floor_label) : null
  }));
}

async function loadPoiCache(city: string, zone: string | null): Promise<QuartierPoi[]> {
  const supabase = getSupabase();
  if (!supabase || !zone) return [];
  const { data } = await supabase
    .from('neighborhood_poi_cache')
    .select('items')
    .eq('city', city)
    .eq('zone', zone)
    .maybeSingle();
  return Array.isArray(data?.items) ? (data.items as QuartierPoi[]) : [];
}

function matchZone(project: DeveloperProject, zones: Awaited<ReturnType<typeof getMarketZones>>) {
  const city = project.city.trim().toLowerCase();
  const zone = (project.zone || '').trim().toLowerCase();
  const inCity = zones.filter((item) => item.city.trim().toLowerCase() === city || item.city_label_fr?.toLowerCase() === city);
  const exact = inCity.find(
    (item) =>
      item.slug.toLowerCase() === zone ||
      item.name_fr.toLowerCase() === zone ||
      item.name_en.toLowerCase() === zone
  );
  return exact ?? inCity[0] ?? null;
}

async function loadDeveloperProfile(project: DeveloperProject): Promise<DeveloperPublicProfile | null> {
  const slug = project.developer_slug?.trim();
  if (!slug) {
    if (!project.developer_name) return null;
    return {
      slug: '',
      name: project.developer_name,
      city: project.city,
      country: project.country === 'AE' ? 'AE' : 'MA',
      description: { fr: '', en: '', ar: '' },
      logoUrl: project.brand_logo_url ?? null,
      website: null,
      trackRecord: []
    };
  }
  const fixture = fixtureDeveloper(slug);
  if (fixture) return fixture;
  const supabase = getSupabase();
  if (!supabase) {
    return {
      slug,
      name: project.developer_name || slug,
      city: project.city,
      country: project.country === 'AE' ? 'AE' : 'MA',
      description: { fr: '', en: '', ar: '' },
      logoUrl: project.brand_logo_url ?? null,
      website: null,
      trackRecord: []
    };
  }
  const { data } = await supabase.from('developers').select('*').eq('slug', slug).eq('is_demo', false).maybeSingle();
  if (!data) {
    return {
      slug,
      name: project.developer_name || slug,
      city: project.city,
      country: project.country === 'AE' ? 'AE' : 'MA',
      description: { fr: '', en: '', ar: '' },
      logoUrl: project.brand_logo_url ?? null,
      website: null,
      trackRecord: []
    };
  }
  const track = Array.isArray(data.track_record) ? data.track_record : [];
  return {
    slug,
    name: String(data.name ?? project.developer_name ?? slug),
    city: String(data.city ?? project.city),
    country: data.country === 'AE' ? 'AE' : 'MA',
    description: {
      fr: String(data.description_fr ?? data.description ?? ''),
      en: String(data.description_en ?? data.description_fr ?? data.description ?? ''),
      ar: String(data.description_ar ?? data.description_fr ?? data.description ?? '')
    },
    logoUrl: (data.logo_url as string | null) ?? project.brand_logo_url ?? null,
    website: (data.website as string | null) ?? null,
    trackRecord: track.flatMap((item: unknown) => {
      if (!item || typeof item !== 'object') return [];
      const row = item as Record<string, unknown>;
      const year = String(row.year ?? '');
      const label_fr = String(row.label_fr ?? row.label ?? '');
      if (!year || !label_fr) return [];
      return [{ year, label: { fr: label_fr, en: String(row.label_en ?? label_fr), ar: String(row.label_ar ?? label_fr) } }];
    })
  };
}

export async function loadCatalogueProgramme(slug: string): Promise<CatalogueProgrammeBundle | null> {
  const fixture = fixtureBundle(slug);
  if (fixture) {
    const zones = await getMarketZones();
    const zoneRow = matchZone(fixture.project, zones);
    const zone = zoneRow ? toZoneMedian(zoneRow) : null;
    return {
      ...fixture,
      zone: zone
        ? {
            slug: zone.slug,
            city: zone.city,
            name: zone.name,
            medianPricePerSqm: zone.medianPricePerSqm,
            grossYieldPct: zone.grossYieldPct,
            source: zone.source,
            currency: zone.currency
          }
        : null
    };
  }

  const project = await getDeveloperProjectBySlug(slug);
  if (!project) return null;
  if (project.is_demo && !isCatalogueFixtureEnabled()) return null;

  const programme = toOffPlanProgramme(project);
  const admin = getSupabaseAdmin();
  const immersive = admin ? ((await loadPublicImmersive(admin, slug)) ?? emptyImmersive(project)) : emptyImmersive(project);
  const [hotspots, zones, pois, developer, all] = await Promise.all([
    loadHotspots(project.id),
    getMarketZones(),
    loadPoiCache(project.city, project.zone),
    loadDeveloperProfile(project),
    getDeveloperProjects()
  ]);
  const zoneRow = matchZone(project, zones);
  const similar = all
    .filter((item) => item.slug !== slug && (item.city === project.city || item.country === project.country))
    .slice(0, 3)
    .map(toOffPlanProgramme);

  return {
    project,
    programme,
    immersive,
    hotspots,
    faq: asFaq(project.faq),
    legal: legalOf(project),
    zone: zoneRow
      ? (() => {
          const zone = toZoneMedian(zoneRow);
          return {
            slug: zone.slug,
            city: zone.city,
            name: zone.name,
            medianPricePerSqm: zone.medianPricePerSqm,
            grossYieldPct: zone.grossYieldPct,
            source: zone.source,
            currency: zone.currency
          };
        })()
      : null,
    pois,
    developer,
    similar,
    fixture: Boolean(project.is_demo)
  };
}

export async function loadDeveloperPublic(slug: string): Promise<{
  developer: DeveloperPublicProfile;
  programmes: OffPlanProgramme[];
  fixture: boolean;
} | null> {
  const fixture = fixtureDeveloper(slug);
  if (fixture) {
    return {
      developer: fixture,
      programmes: (await getDeveloperProjects()).filter((item) => item.developer_slug === slug).map(toOffPlanProgramme),
      fixture: true
    };
  }
  const projects = (await getDeveloperProjects()).filter((item) => item.developer_slug === slug);
  if (!projects.length) return null;
  const developer = await loadDeveloperProfile(projects[0]);
  if (!developer) return null;
  return { developer, programmes: projects.map(toOffPlanProgramme), fixture: false };
}
