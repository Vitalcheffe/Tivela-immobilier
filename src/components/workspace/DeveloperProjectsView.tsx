'use client';

import { loc } from '@/lib/workspace-demo';
import { useDeveloperProjects } from '@/lib/workspace-api';
import { tWorkspace } from './copy';
import { Money, StatusPill, SurfaceCard } from './workspace-ui';

export function DeveloperProjectsView({ locale, market }: { locale: string; market: 'all' | 'ma' | 'ae' }) {
  const copy = tWorkspace(locale);
  const load = useDeveloperProjects();
  const projects = load.data.filter((p) => market === 'all' || (market === 'ma' ? p.country === 'MA' : p.country === 'AE'));

  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-500">{copy.developers}</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[#0A0A0A]">{copy.projectsTitle}</h1>
      <p className="mt-2 text-sm text-stone-500">{load.source === 'api' ? copy.sourceApi : copy.sourceDemo}</p>

      <div className="mt-6 grid gap-3 lg:grid-cols-2">
        {projects.map((project) => {
          const available = project.unitsTotal - project.unitsSold;
          const pct = Math.round((project.unitsSold / project.unitsTotal) * 100);
          return (
            <SurfaceCard key={project.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <StatusPill tone={project.country === 'MA' ? 'slate' : 'amber'}>{project.zone}</StatusPill>
                  <h2 className="mt-3 text-xl font-semibold tracking-tight text-[#0A0A0A]">{loc(project.name, locale)}</h2>
                  <p className="mt-1 text-sm text-stone-500">
                    {project.developer} · {project.city}
                  </p>
                </div>
                <div className="text-end">
                  <p className="text-[11px] uppercase tracking-[0.12em] text-stone-500">{copy.from}</p>
                  <Money amount={project.priceFrom} currency={project.currency} locale={locale} className="text-lg font-semibold text-[#0A0A0A]" />
                </div>
              </div>

              <div className="mt-5">
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="tabular-nums text-stone-600">
                    {copy.sold} {project.unitsSold} / {project.unitsTotal} {copy.units}
                  </span>
                  <span className="tabular-nums font-semibold text-[#0A0A0A]">{pct}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[#F4F3EF]">
                  <div className="h-full rounded-full bg-[#0A0A0A]" style={{ width: `${pct}%` }} />
                </div>
                <div className="mt-3 flex flex-wrap gap-4 text-xs text-stone-500">
                  <span className="tabular-nums">
                    {copy.available} {available}
                  </span>
                  <span>
                    {copy.delivery} {loc(project.delivery, locale)}
                  </span>
                </div>
              </div>
            </SurfaceCard>
          );
        })}
      </div>
    </div>
  );
}
