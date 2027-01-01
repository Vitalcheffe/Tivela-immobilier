'use client';

import { useEffect, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { DIASPORA_STEPS, type DiasporaLocale } from '@/lib/diaspora/protocol';
import {
  diasporaProgressPct,
  EMPTY_DIASPORA_PROGRESS,
  readLocalDiasporaProgress,
  writeLocalDiasporaProgress,
  type DiasporaProgress
} from '@/lib/diaspora/progress';
import { authedFetch } from '@/lib/workspace-api';

const COPY = {
  fr: { title: 'Protocole diaspora', open: 'Ouvrir le parcours', done: 'fait' },
  en: { title: 'Diaspora protocol', open: 'Open the path', done: 'done' },
  ar: { title: 'مسار الجالية', open: 'فتح المسار', done: 'منجز' }
} as const;

export function DiasporaChecklist({ locale }: { locale: string }) {
  const loc: DiasporaLocale = locale === 'en' || locale === 'ar' ? locale : 'fr';
  const copy = COPY[loc];
  const [progress, setProgress] = useState<DiasporaProgress>(EMPTY_DIASPORA_PROGRESS);

  useEffect(() => {
    let alive = true;
    (async () => {
      const res = await authedFetch('/api/workspace/diaspora');
      if (!alive) return;
      if (res?.ok) {
        const json = (await res.json()) as { progress?: unknown };
        if (json.progress) {
          setProgress(writeLocalDiasporaProgress(json.progress as DiasporaProgress));
          return;
        }
      }
      setProgress(readLocalDiasporaProgress());
    })();
    return () => {
      alive = false;
    };
  }, []);

  async function toggle(id: (typeof DIASPORA_STEPS)[number]['id']) {
    const done = progress.completed.includes(id);
    const next = writeLocalDiasporaProgress({
      ...progress,
      completed: done ? progress.completed.filter((item) => item !== id) : [...progress.completed, id]
    });
    setProgress(next);
    await authedFetch('/api/workspace/diaspora', { method: 'POST', body: JSON.stringify(next) });
  }

  return (
    <section className="mb-6 rounded-[28px] border border-[#E7E3DC] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{copy.title}</h2>
        <p className="text-sm text-[#5C5852]">{diasporaProgressPct(progress)}%</p>
      </div>
      <ul className="mt-4 space-y-2">
        {DIASPORA_STEPS.map((step) => (
          <li key={step.id}>
            <label className="flex min-h-11 items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={progress.completed.includes(step.id)}
                onChange={() => void toggle(step.id)}
              />
              <span>
                {step.index}. {step.title[loc]}
              </span>
            </label>
          </li>
        ))}
      </ul>
      <Link href="/diaspora" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">
        {copy.open}
      </Link>
    </section>
  );
}
