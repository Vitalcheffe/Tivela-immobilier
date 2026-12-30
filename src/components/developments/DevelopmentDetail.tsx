import Link from 'next/link';
import type { DeveloperProject } from '@/lib/types';
import { formatNumber } from '@/lib/currency';
import { BrochureLeadForm } from '@/components/developments/BrochureLeadForm';
import { DETAIL_COPY } from '@/components/developments/copy';

export function DevelopmentDetail({ locale, project }: { locale: 'fr' | 'en' | 'ar'; project: DeveloperProject }) {
  const t = DETAIL_COPY[locale];
  return (
    <div className="mx-auto max-w-[1180px] px-4 py-10 md:px-8">
      <Link href={`/${locale}/programmes`} className="text-sm text-muted">← {t.back}</Link>
      <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
        {project.city}{project.zone ? ` · ${project.zone}` : ''}
      </p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight md:text-5xl">{project.title}</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {project.price_from_mad != null ? <div className="rounded-[24px] bg-white p-5 shadow-card"><p className="text-xs text-muted">MAD</p><p className="mt-2 text-2xl font-semibold tabular-nums">{formatNumber(project.price_from_mad, locale)}</p></div> : null}
        {project.price_from_aed != null ? <div className="rounded-[24px] bg-white p-5 shadow-card"><p className="text-xs text-muted">AED</p><p className="mt-2 text-2xl font-semibold tabular-nums">{formatNumber(project.price_from_aed, locale)}</p></div> : null}
        {project.units_total != null ? <div className="rounded-[24px] bg-white p-5 shadow-card"><p className="text-xs text-muted">{project.units_available ?? '—'} / {project.units_total}</p></div> : null}
      </div>
      <div className="mt-8">
        <BrochureLeadForm locale={locale} projectSlug={project.slug} projectTitle={project.title} />
      </div>
    </div>
  );
}
