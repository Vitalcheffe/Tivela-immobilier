'use client';

import { useEffect, useState } from 'react';
import { CatalogDesk } from '@/components/supply/CatalogDesk';

export function AdminCatalogConsole() {
  const [jobs, setJobs] = useState<Array<{ id: string; kind: string; status: string; error: string | null }>>([]);

  useEffect(() => {
    void fetch('/api/admin/catalog/jobs')
      .then(async (res) => {
        if (!res.ok) return;
        const body = await res.json();
        setJobs(body.jobs ?? []);
      })
      .catch(() => undefined);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Catalogue</h1>
        <p className="mt-1 text-sm text-muted">Brochure PDF, jobs d’extraction, relecture avant modération.</p>
      </div>
      <CatalogDesk locale="fr" admin />
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-muted">
              <th className="px-5 py-3">Job</th>
              <th className="px-5 py-3">Type</th>
              <th className="px-5 py-3">Statut</th>
              <th className="px-5 py-3">Erreur</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id} className="border-b border-line last:border-0">
                <td className="px-5 py-3 font-mono text-xs">{job.id.slice(0, 8)}</td>
                <td className="px-5 py-3">{job.kind}</td>
                <td className="px-5 py-3">{job.status}</td>
                <td className="px-5 py-3 text-muted">{job.error || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
