import Link from 'next/link';
import type { DeveloperProject } from '@/lib/types';
import { formatNumber } from '@/lib/currency';
import { BrochureLeadForm } from '@/components/developments/BrochureLeadForm';
import { PaymentPlanCalculator } from '@/components/developments/PaymentPlanCalculator';
import { DETAIL_COPY } from '@/components/developments/copy';

/** Fiche programme — champs réels de `developer_projects` uniquement. */
export function DevelopmentDetail({ locale, project }: { locale: 'fr' | 'en' | 'ar'; project: DeveloperProject }) {
  const t = DETAIL_COPY[locale];
  const priceMad = project.price_from_mad;
  const priceAed = project.price_from_aed;
  const units =
    project.units_available != null && project.units_total != null
      ? `${project.units_available} ${t.of} ${project.units_total}`
      : project.units_available != null
        ? String(project.units_available)
        : null;

  return (
    <>
      <div className="border-b border-line bg-surface">
        <div className="mx-auto max-w-site px-4 py-8 md:px-6 md:py-12">
          <Link href={`/${locale}/programmes`} className="text-sm text-muted hover:text-ink">
            ← {t.back}
          </Link>
          <p className="eyebrow mt-5">
            {project.city}
            {project.zone ? ` · ${project.zone}` : ''}
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight md:text-5xl">{project.title}</h1>
          <p className="mt-4 text-sm leading-relaxed text-muted">{t.realFields}</p>
        </div>
      </div>

      <div className="mx-auto max-w-site px-4 py-8 md:px-6 md:py-12">
        <section>
          <h2 className="text-2xl font-semibold tracking-tight">{t.metrics}</h2>
          <dl className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {priceMad != null ? <Metric label={`${t.from} MAD`} value={`${formatNumber(priceMad, locale)} MAD`} /> : null}
            {priceAed != null ? <Metric label={`${t.from} AED`} value={`${formatNumber(priceAed, locale)} AED`} /> : null}
            {project.delivery_quarter ? <Metric label={t.delivery} value={project.delivery_quarter} /> : null}
            {project.status ? <Metric label={t.status} value={project.status} /> : null}
            <Metric label={t.city} value={project.city} />
            {project.zone ? <Metric label={t.zone} value={project.zone} /> : null}
            {units ? <Metric label={t.availability} value={units} /> : null}
          </dl>
        </section>

        <section className="mt-10 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="min-w-0">
            <BrochureLeadForm locale={locale} project={project} />
          </div>
        </section>

        <div className="mt-10 min-w-0">
          <PaymentPlanCalculator locale={locale} project={project} />
        </div>
      </div>
    </>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-card border border-line bg-white px-4 py-4">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-1 text-lg font-semibold tabular-nums tracking-tight" dir="ltr">
        {value}
      </dd>
    </div>
  );
}
