'use client';

import { useEffect, useState } from 'react';
import { immersiveDeskFetch } from '@/features/offplan-immersive/client';
import type { ImmersiveDeskPayload, ImmersiveLocale } from '@/features/offplan-immersive/types';
import { toOffPlanProgramme } from '@/lib/programmes';
import type { DeveloperProject } from '@/lib/types';
import { ProgrammeExperience } from './ProgrammeExperience';
import type { CatalogueProgrammeBundle } from './types';

export function PreviewLoader({ locale, projectId }: { locale: ImmersiveLocale; projectId: string }) {
  const [bundle, setBundle] = useState<CatalogueProgrammeBundle | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    void immersiveDeskFetch(`/api/workspace/offplan-immersive/${projectId}`).then(async (res) => {
      if (!res?.ok) {
        setError(locale === 'en' ? 'Preview unavailable.' : 'Aperçu indisponible.');
        return;
      }
      const data = (await res.json()) as ImmersiveDeskPayload;
      const project = {
        id: data.project.id,
        developer_user_id: data.project.developer_user_id,
        title: data.project.title,
        slug: data.project.slug,
        city: data.project.city,
        zone: data.project.zone,
        country: data.project.country,
        units_total: data.lots.length,
        units_available: data.lots.filter((lot) => lot.status === 'disponible').length,
        price_from_mad: data.project.currency === 'AED' ? null : data.lots.reduce<number | null>((min, lot) => (lot.price != null && (min == null || lot.price < min) ? lot.price : min), null),
        price_from_aed: data.project.currency === 'AED' ? data.lots.reduce<number | null>((min, lot) => (lot.price != null && (min == null || lot.price < min) ? lot.price : min), null) : null,
        delivery_quarter: null,
        status: data.project.status,
        created_at: null,
        is_demo: false,
        developer_name: data.project.developer_name,
        title_fr: data.project.title_fr,
        title_en: data.project.title_en,
        title_ar: data.project.title_ar,
        cover_src: data.project.cover_src,
        currency: (data.project.currency as DeveloperProject['currency']) ?? null,
        progress_pct: data.project.progress_pct,
        brochure_url: data.project.brochure_url,
        hero_video_url: data.project.hero_video_url,
        hero_video_poster: data.project.hero_video_poster
      } satisfies DeveloperProject;
      setBundle({
        project,
        programme: toOffPlanProgramme(project),
        immersive: data,
        hotspots: data.hotspots ?? [],
        faq: [],
        legal: {
          escrowAccount: null,
          reraPermit: null,
          oqoodRef: null,
          titleReference: null,
          buildingPermit: null,
          handoverDate: null
        },
        zone: null,
        pois: [],
        developer: data.project.developer_name
          ? {
              slug: '',
              name: data.project.developer_name,
              city: data.project.city,
              country: data.project.country === 'AE' ? 'AE' : 'MA',
              description: { fr: '', en: '', ar: '' },
              logoUrl: data.project.brand_logo_url,
              website: null,
              trackRecord: []
            }
          : null,
        similar: [],
        fixture: false
      });
    });
  }, [locale, projectId]);

  if (error) return <p className="px-4 py-16 text-sm text-[#5C5852]">{error}</p>;
  if (!bundle) return <p className="px-4 py-16 text-sm text-[#5C5852]">…</p>;
  return (
    <div>
      <p className="bg-[#111111] px-4 py-2 text-center text-xs font-semibold uppercase tracking-[0.16em] text-white">
        {locale === 'en' ? 'Draft preview' : locale === 'ar' ? 'معاينة المسودة' : 'Aperçu brouillon'}
      </p>
      <ProgrammeExperience locale={locale} bundle={bundle} />
    </div>
  );
}
