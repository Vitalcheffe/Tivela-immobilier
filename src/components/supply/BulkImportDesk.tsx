'use client';

import { useEffect, useState } from 'react';
import { catalogFetch, uploadCatalogFile } from './catalog-client';

export function BulkImportDesk({ locale }: { locale: string }) {
  const fr = locale !== 'en' && locale !== 'ar';
  const ar = locale === 'ar';
  const [message, setMessage] = useState('');
  const [feeds, setFeeds] = useState<Array<{ id: string; name: string; url: string; last_status: string | null }>>([]);
  const [feedName, setFeedName] = useState('');
  const [feedUrl, setFeedUrl] = useState('');

  async function loadFeeds() {
    const res = await catalogFetch('/api/workspace/catalog/feeds');
    if (!res?.ok) return;
    const body = await res.json();
    setFeeds(body.feeds ?? []);
  }

  useEffect(() => {
    void loadFeeds();
  }, []);

  async function onFile(file: File) {
    setMessage(fr ? 'Import en cours…' : ar ? 'جارٍ الاستيراد…' : 'Importing…');
    try {
      const path = await uploadCatalogFile(file, 'import');
      const res = await catalogFetch('/api/workspace/catalog/import', {
        method: 'POST',
        body: JSON.stringify({ path, filename: file.name, apply: true })
      });
      const body = res ? await res.json() : null;
      setMessage(res?.ok ? (fr ? 'Import lancé. Les lignes valides deviennent des brouillons.' : ar ? 'بدأ الاستيراد. الصفوف الصحيحة تصبح مسودات.' : 'Import started.') : body?.error || 'import_failed');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'import_failed');
    }
  }

  async function addFeed() {
    const res = await catalogFetch('/api/workspace/catalog/feeds', {
      method: 'POST',
      body: JSON.stringify({ name: feedName, url: feedUrl, format: 'auto' })
    });
    setMessage(res?.ok ? (fr ? 'Flux enregistré.' : ar ? 'تم حفظ التغذية.' : 'Feed saved.') : fr ? 'Flux refusé.' : ar ? 'رُفضت التغذية.' : 'Feed rejected.');
    await loadFeeds();
  }

  return (
    <section className="mb-6 rounded-[28px] border border-[#E7E3DC] bg-white p-5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#736E66]">{fr ? 'Import en masse' : ar ? 'استيراد جماعي' : 'Bulk import'}</p>
      <h2 className="mt-2 font-display text-2xl tracking-tight">{fr ? 'CSV, Excel ou flux CRM' : ar ? 'CSV أو Excel أو تغذية CRM' : 'CSV, Excel or CRM feed'}</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className="rounded-full border border-[#E7E3DC] px-3 py-1.5 text-sm font-semibold"
          onClick={() => {
            window.location.href = '/api/workspace/catalog/import/template?format=csv';
          }}
        >
          Template CSV
        </button>
        <button
          type="button"
          className="rounded-full border border-[#E7E3DC] px-3 py-1.5 text-sm font-semibold"
          onClick={() => {
            window.location.href = '/api/workspace/catalog/import/template?format=xlsx';
          }}
        >
          Template Excel
        </button>
        <label className="rounded-full bg-[#111111] px-3 py-1.5 text-sm font-semibold text-white">
          {fr ? 'Importer un fichier' : ar ? 'استيراد ملف' : 'Import a file'}
          <input
            type="file"
            accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = '';
              if (file) void onFile(file);
            }}
          />
        </label>
      </div>
      <div className="mt-4 grid gap-2 md:grid-cols-[1fr_2fr_auto]">
        <input className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" placeholder={fr ? 'Nom du flux' : ar ? 'اسم التغذية' : 'Feed name'} value={feedName} onChange={(e) => setFeedName(e.target.value)} />
        <input className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" placeholder="https://crm.example/feed.xml" value={feedUrl} onChange={(e) => setFeedUrl(e.target.value)} />
        <button type="button" className="rounded-full border border-[#E7E3DC] px-4 py-2 text-sm font-semibold" onClick={() => void addFeed()}>
          {fr ? 'Ajouter le flux' : ar ? 'إضافة التغذية' : 'Add feed'}
        </button>
      </div>
      {message ? <p className="mt-3 text-sm">{message}</p> : null}
      <ul className="mt-3 space-y-1 text-sm text-[#736E66]">
        {feeds.map((feed) => (
          <li key={feed.id}>
            {feed.name} · {feed.last_status || '—'}
          </li>
        ))}
      </ul>
    </section>
  );
}
