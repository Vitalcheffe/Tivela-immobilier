import type { SupabaseClient } from '@supabase/supabase-js';
import { syncLotsFromUnits } from './store';

function looksLikePlan(width: number, height: number): boolean {
  if (width < 400 || height < 400) return false;
  const ratio = width / height;
  return ratio > 0.55 && ratio < 1.9;
}

export async function prefillImmersiveFromBrochure(
  admin: SupabaseClient,
  input: {
    projectId: string;
    units: unknown;
    currency?: string | null;
    country?: string;
    gallery: Array<{ src: string }>;
    brochurePath?: string | null;
    brochureUrl?: string | null;
  }
): Promise<void> {
  await syncLotsFromUnits(admin, {
    id: input.projectId,
    units: input.units,
    currency: input.currency,
    country: input.country
  });

  const { count } = await admin
    .from('programme_plan_sheets')
    .select('id', { count: 'exact', head: true })
    .eq('project_id', input.projectId);
  if ((count ?? 0) === 0) {
    const candidates = input.gallery.filter((item) => item.src).slice(0, 6);
    if (candidates.length) {
      await admin.from('programme_plan_sheets').insert(
        candidates.map((item, index) => ({
          project_id: input.projectId,
          kind: index === 0 ? 'masterplan' : 'floor',
          image_url: item.src,
          label_fr: index === 0 ? 'Plan extrait de la brochure' : `Plan ${index + 1}`,
          label_en: index === 0 ? 'Plan extracted from the brochure' : `Plan ${index + 1}`,
          label_ar: index === 0 ? 'مخطط مستخرج من الكتيّب' : `مخطط ${index + 1}`,
          sort_order: index,
          source: 'pdf'
        }))
      );
    }
  }

  if (input.brochurePath || input.brochureUrl) {
    const existing = await admin
      .from('programme_documents')
      .select('id')
      .eq('project_id', input.projectId)
      .eq('kind', 'brochure')
      .maybeSingle();
    if (!existing.data) {
      await admin.from('programme_documents').insert({
        project_id: input.projectId,
        kind: 'brochure',
        title_fr: 'Brochure',
        title_en: 'Brochure',
        title_ar: 'الكتيّب',
        storage_path: input.brochurePath ?? null,
        public_url: input.brochureUrl ?? null,
        gated: true
      });
    }
  }
}

export { looksLikePlan };
