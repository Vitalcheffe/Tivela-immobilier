import Link from 'next/link';
import { Building2, MapPin } from 'lucide-react';
import type { DeveloperProject } from '@/lib/types';
import { formatNumber } from '@/lib/currency';
import { HUB_COPY } from '@/components/developments/copy';

/** Carte programme — champs réels de `developer_projects` uniquement. */
export function DevelopmentCard({ locale, project }: { locale: 'fr' | 'en' | 'ar'; project: DeveloperProject }) {
  const t = HUB_COPY[locale];
  const hasPrice = project.price_from_mad != null || project.price_from_aed != null;

  return (
    <article className="group flex h-full flex-col rounded-card border border-line bg-white p-5 shadow-card transition hover:shadow-lift md:p-6">
      <div className="flex items-start justify-between gap-3">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
          <MapPin size={13} />
          {project.city}
          {project.zone ? ` · ${project.zone}` : ''}
        </p>
        {project.delivery_quarter ? (
          <span className="whitespace-nowrap rounded-full bg-surface px-2.5 py-1 text-[11px] font-semibold tabular-nums text-ink">
            {project.delivery_quarter}
          </span>
        ) : null}
      </div>
      <h2 className="mt-3 text-xl font-semibold tracking-tight">
        <Link href={`/${locale}/programmes/${project.slug}`} className="hover:text-ink/80">
          {project.title}
        </Link>
      </h2>
      {hasPrice ? (
        <p className="mt-3 text-lg font-semibold tabular-nums" dir="ltr">
          {t.from}{' '}
          {project.price_from_mad != null ? `${formatNumber(project.price_from_mad, locale)} MAD` : null}
          {project.price_from_mad != null && project.price_from_aed != null ? (
            <span className="mx-1 text-muted">·</span>
          ) : null}
          {project.price_from_aed != null ? `${formatNumber(project.price_from_aed, locale)} AED` : null}
        </p>
      ) : null}
      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="text-xs text-muted">{t.units}</dt>
          <dd className="mt-0.5 font-semibold tabular-nums" dir="ltr">
            {project.units_available != null && project.units_total != null
              ? `${project.units_available} / ${project.units_total}`
              : project.units_available != null
                ? String(project.units_available)
                : project.units_total != null
                  ? String(project.units_total)
                  : '—'}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted">{t.status}</dt>
          <dd className="mt-0.5 font-semibold">
            {project.status ? (
              <span className="inline-flex items-center gap-1.5">
                <Building2 size={13} />
                {project.status}
              </span>
            ) : (
              '—'
            )}
          </dd>
        </div>
      </dl>
      <Link href={`/${locale}/programmes/${project.slug}`} className="btn-secondary mt-5 w-full">
        {t.open}
      </Link>
    </article>
  );
}
