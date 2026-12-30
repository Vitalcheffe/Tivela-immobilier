'use client';

import { useMemo, useState } from 'react';
import { Building2, Calculator, Layers } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import type { DeveloperProject } from '@/lib/types';
import { DevelopmentCard } from '@/components/developments/DevelopmentCard';
import { HUB_COPY } from '@/components/developments/copy';
import { FadeRise } from '@/components/motion';

type PriceBand = 'all' | 'under_5m' | '5_10m' | 'over_10m';

function FilterSelect({
  label,
  value,
  onChange,
  options
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: [string, string][];
}) {
  return (
    <label className="block">
      <span className="field-label">{label}</span>
      <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([id, text]) => (
          <option key={id} value={id}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

export function DevelopmentsHub({ locale, projects }: { locale: 'fr' | 'en' | 'ar'; projects: DeveloperProject[] }) {
  const t = HUB_COPY[locale];
  const [market, setMarket] = useState<'all' | 'MA' | 'AE'>('all');
  const [priceBand, setPriceBand] = useState<PriceBand>('all');

  const results = useMemo(() => {
    return projects.filter((project) => {
      if (market !== 'all' && project.country !== market) return false;
      const mad = project.price_from_mad;
      if (mad == null) return priceBand === 'all';
      if (priceBand === 'under_5m' && mad >= 5_000_000) return false;
      if (priceBand === '5_10m' && (mad < 5_000_000 || mad >= 10_000_000)) return false;
      if (priceBand === 'over_10m' && mad < 10_000_000) return false;
      return true;
    });
  }, [projects, market, priceBand]);

  /* État vide guidé : aucun programme réel (is_demo exclu) en base aujourd'hui.
     Conversion promoteur au lieu de fiches fabriquées. */
  if (projects.length === 0) {
    return (
      <FadeRise>
        <section className="overflow-hidden rounded-card border border-line bg-white shadow-card">
          <div className="grid gap-10 px-6 py-12 md:px-12 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <p className="eyebrow">{t.emptyEyebrow}</p>
              <h2 className={`mt-5 font-display text-[clamp(1.8rem,3.4vw,2.8rem)] font-semibold tracking-tight ${locale === 'ar' ? 'leading-[1.35]' : 'leading-[1.12]'}`}>
                {t.emptyTitle} <em className="font-editorial">{t.emptyAccent}</em>
              </h2>
              <p className="mt-5 max-w-xl text-sm leading-7 text-muted">{t.emptyLead}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/pour-promoteurs" className="btn-primary">
                  {t.emptyCtaDev}
                </Link>
                <Link href="/workspace/promoteur" className="btn-secondary">
                  {t.emptyCtaWorkspace} ↗
                </Link>
              </div>
            </div>
            <div className="space-y-3">
              {[
                { icon: <Building2 size={16} />, title: t.emptyS1, hint: t.emptyS1Hint },
                { icon: <Layers size={16} />, title: t.emptyS2, hint: t.emptyS2Hint },
                { icon: <Calculator size={16} />, title: t.emptyS3, hint: t.emptyS3Hint }
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-4 rounded-[24px] border border-line bg-canvas p-5">
                  <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-ink shadow-[inset_0_0_0_1px_var(--line)]">
                    {item.icon}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{item.title}</p>
                    <p className="mt-1 text-sm leading-6 text-muted">{item.hint}</p>
                  </div>
                </div>
              ))}
              <div className="pt-2">
                <Link href="/pour-acheteurs" className="btn-ghost">
                  {t.emptyCtaBuyers} ↗
                </Link>
              </div>
            </div>
          </div>
        </section>
      </FadeRise>
    );
  }

  return (
    <div>
      <div className="rounded-card border border-line bg-white p-4 shadow-card md:p-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <FilterSelect
            label={t.market}
            value={market}
            onChange={(v) => setMarket(v as 'all' | 'MA' | 'AE')}
            options={[
              ['all', t.allMarkets],
              ['MA', t.morocco],
              ['AE', t.dubai]
            ]}
          />
          <FilterSelect
            label={t.price}
            value={priceBand}
            onChange={(v) => setPriceBand(v as PriceBand)}
            options={[
              ['all', t.allPrices],
              ['under_5m', t.under5],
              ['5_10m', t.mid],
              ['over_10m', t.over10]
            ]}
          />
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">
            <span className="font-semibold tabular-nums text-ink">{results.length}</span> {t.results}
          </p>
          <button
            type="button"
            className="btn-ghost !px-3 !py-2 text-sm"
            onClick={() => {
              setMarket('all');
              setPriceBand('all');
            }}
          >
            {t.reset}
          </button>
        </div>
      </div>

      {results.length === 0 ? (
        <p className="mt-10 text-center text-sm text-muted">{t.empty}</p>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {results.map((project) => (
            <DevelopmentCard key={project.slug} locale={locale} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
