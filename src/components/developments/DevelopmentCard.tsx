import Link from 'next/link';
import { MapPin } from 'lucide-react';
import type { DeveloperProject } from '@/lib/types';
import { formatNumber } from '@/lib/currency';
import { HUB_COPY } from '@/components/developments/copy';

export function DevelopmentCard({ locale, project }: { locale: 'fr' | 'en' | 'ar'; project: DeveloperProject }) {
  const t = HUB_COPY[locale];
  return (
    <article className="flex h-full flex-col rounded-[28px] border border-line bg-white p-5 shadow-card md:p-6">
      <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
        <MapPin size={13} />
        {project.city}
        {project.zone ? ` · ${project.zone}` : ''}
      </p>
      <h2 className="mt-3 text-xl font-semibold tracking-tight">
        <Link href={`/${locale}/programmes/${project.slug}`}>{project.title}</Link>
      </h2>
      {project.price_from_mad != null || project.price_from_aed != null ? (
        <p className="mt-3 text-lg font-semibold tabular-nums">
          {project.price_from_mad != null ? `${formatNumber(project.price_from_mad, locale)} MAD` : null}
          {project.price_from_mad != null && project.price_from_aed != null ? ' · ' : null}
          {project.price_from_aed != null ? `${formatNumber(project.price_from_aed, locale)} AED` : null}
        </p>
      ) : null}
      {project.units_available != null && project.units_total != null ? (
        <p className="mt-2 text-sm text-muted">{project.units_available} / {project.units_total}</p>
      ) : null}
      {project.delivery_quarter ? <p className="mt-2 text-sm text-muted">{project.delivery_quarter}</p> : null}
      <Link href={`/${locale}/programmes/${project.slug}`} className="mt-5 text-sm font-semibold">{t.results ? '→' : '→'}</Link>
    </article>
  );
}
