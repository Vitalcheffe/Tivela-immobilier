'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import type { DeveloperProject } from '@/lib/types';
import { DevelopmentCard } from '@/components/developments/DevelopmentCard';
import { HUB_COPY } from '@/components/developments/copy';

export function DevelopmentsHub({ locale, projects }: { locale: 'fr' | 'en' | 'ar'; projects: DeveloperProject[] }) {
  const t = HUB_COPY[locale];
  const [market, setMarket] = useState<'all' | 'MA' | 'AE'>('all');
  const results = useMemo(
    () => projects.filter((project) => market === 'all' || project.country === market),
    [market, projects]
  );

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {([
          ['all', t.allMarkets],
          ['MA', t.morocco],
          ['AE', t.dubai]
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setMarket(id)}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${market === id ? 'bg-ink text-white' : 'border border-line bg-white'}`}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="mt-6 text-sm text-muted">
        <span className="font-semibold tabular-nums text-ink">{results.length}</span> {t.results}
      </p>
      {results.length === 0 ? (
        <div className="mt-8 rounded-[28px] border border-line bg-white px-6 py-16 text-center shadow-card">
          <p className="text-sm font-semibold">{t.empty}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href={`/${locale}/pour-promoteurs`} className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white">
              {locale === 'en' ? 'Publish a programme' : locale === 'ar' ? 'انشر مشروعاً' : 'Publier un programme'}
            </Link>
            <Link href={`/${locale}/contact`} className="rounded-full border border-line px-4 py-2 text-sm font-semibold">
              {locale === 'en' ? 'Contact' : locale === 'ar' ? 'تواصل' : 'Contact'}
            </Link>
          </div>
        </div>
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
