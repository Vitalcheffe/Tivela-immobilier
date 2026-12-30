'use client';

import { useState } from 'react';
import type { CollectionFilters, SavedSearch } from './catalog';
import { summarizeFilters } from './catalog';
import type { CollectionCopy, CollectionLocale } from './copy';

export function AlertDrawer({
  open,
  locale,
  copy,
  filters,
  saved,
  onClose,
  onApply,
  onRemove,
  onSaveLocal,
  onAlertSaved
}: {
  open: boolean;
  locale: CollectionLocale;
  copy: CollectionCopy;
  filters: CollectionFilters;
  saved: SavedSearch[];
  onClose: () => void;
  onApply: (filters: CollectionFilters) => void;
  onRemove: (id: string) => void;
  onSaveLocal: () => void;
  onAlertSaved: (message: string) => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');

  if (!open) return null;

  async function submitAlert() {
    setBusy(true);
    setStatus('');
    onSaveLocal();
    const interest = `Alerte collection: ${summarizeFilters(filters, locale)}`.slice(0, 600);
    try {
      if (email || phone) {
        const response = await fetch('/api/leads', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name || null,
            email: email || null,
            phone: phone || null,
            interest,
            source: 'web'
          })
        });
        if (!response.ok) throw new Error('lead_failed');
        setStatus(copy.alertSaved);
        onAlertSaved(copy.alertSaved);
      } else {
        setStatus(copy.alertLocal);
        onAlertSaved(copy.alertLocal);
      }
    } catch {
      const failed = locale === 'en' ? 'The alert could not be sent.' : locale === 'ar' ? 'تعذّر إرسال التنبيه.' : 'L’alerte n’a pas pu être envoyée.';
      setStatus(failed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[80] flex justify-end bg-[#111111]/25" onClick={onClose}>
      <aside
        className="flex h-full w-full max-w-md flex-col border-s border-[#E7E3DC] bg-[#FAF9F6] p-6"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-labelledby="collection-alert-title"
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.alerts}</p>
            <h2 id="collection-alert-title" className="mt-2 font-display text-2xl text-[#111111]">
              {copy.drawerTitle}
            </h2>
            <p className="mt-2 text-sm text-[#5C5852]">{copy.drawerLead}</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-full border border-[#E7E3DC] px-3 py-1.5 text-xs font-semibold">
            {copy.close}
          </button>
        </div>

        <p className="rounded-2xl border border-[#E7E3DC] bg-white px-4 py-3 text-sm text-[#111111]">{summarizeFilters(filters, locale)}</p>

        <div className="mt-5 space-y-3">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder={copy.name} className="w-full rounded-full border border-[#E7E3DC] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#111111]" />
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder={copy.email} type="email" className="w-full rounded-full border border-[#E7E3DC] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#111111]" />
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={copy.phone} className="w-full rounded-full border border-[#E7E3DC] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#111111]" />
          <button
            type="button"
            disabled={busy}
            onClick={submitAlert}
            className="w-full rounded-full bg-[#111111] px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
          >
            {copy.alertCta}
          </button>
          {status ? <p className="text-sm text-[#5C5852]">{status}</p> : null}
        </div>

        <div className="mt-8 min-h-0 flex-1 overflow-auto">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.savedList}</p>
          {saved.length === 0 ? (
            <p className="text-sm text-[#5C5852]">{copy.noSaved}</p>
          ) : (
            <ul className="space-y-2">
              {saved.map((item) => (
                <li key={item.id} className="rounded-2xl border border-[#E7E3DC] bg-white p-3">
                  <p className="text-sm font-medium text-[#111111]">{item.label}</p>
                  <div className="mt-2 flex gap-2">
                    <button type="button" onClick={() => onApply(item.filters)} className="rounded-full border border-[#111111] px-3 py-1 text-xs font-semibold">
                      {copy.apply}
                    </button>
                    <button type="button" onClick={() => onRemove(item.id)} className="rounded-full border border-[#E7E3DC] px-3 py-1 text-xs font-semibold text-[#5C5852]">
                      {copy.remove}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
