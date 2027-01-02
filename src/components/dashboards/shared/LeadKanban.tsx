'use client';

import { useEffect, useMemo, useState } from 'react';
import { authedFetch, useWorkspaceLeads, type WorkspaceLead } from '@/lib/workspace-api';
import { KANBAN_COLUMNS, KANBAN_LABELS, kanbanColumn, type KanbanColumn } from '@/lib/lead-pipeline';
import { formatNumber } from '@/lib/currency';

type Locale = 'fr' | 'en' | 'ar';

const COPY = {
  fr: {
    title: 'Pipeline des leads',
    lead: 'Nouveau → contacté → visite → offre → gagné ou perdu. Les notes et l’historique restent attachés au lead.',
    empty: 'Aucun lead sur ce compte. Le premier contact apparaîtra ici dès qu’une demande arrive.',
    loading: 'Chargement du pipeline…',
    signedOut: 'Connectez-vous pour voir le pipeline réel.',
    notes: 'Notes',
    history: 'Historique',
    addNote: 'Ajouter une note',
    save: 'Enregistrer',
    move: 'Déplacer'
  },
  en: {
    title: 'Lead pipeline',
    lead: 'New → contacted → viewing → offer → won or lost. Notes and history stay on the lead.',
    empty: 'No lead on this account yet. The first enquiry will land here.',
    loading: 'Loading the pipeline…',
    signedOut: 'Sign in to see the real pipeline.',
    notes: 'Notes',
    history: 'History',
    addNote: 'Add a note',
    save: 'Save',
    move: 'Move'
  },
  ar: {
    title: 'مسار العملاء',
    lead: 'جديد → تم التواصل → زيارة → عرض → رابح أو ضائع. الملاحظات والسجل يبقيان على العميل.',
    empty: 'لا عميل في هذا الحساب بعد. سيظهر أول طلب هنا.',
    loading: 'جار تحميل المسار…',
    signedOut: 'سجّلوا الدخول لرؤية المسار الحقيقي.',
    notes: 'ملاحظات',
    history: 'السجل',
    addNote: 'إضافة ملاحظة',
    save: 'حفظ',
    move: 'نقل'
  }
} as const;

function asLocale(locale: string): Locale {
  return locale === 'en' || locale === 'ar' ? locale : 'fr';
}

export function LeadKanban({ locale }: { locale: string }) {
  const loc = asLocale(locale);
  const copy = COPY[loc];
  const leads = useWorkspaceLeads();
  const [openId, setOpenId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [notes, setNotes] = useState<Array<{ id: string; body: string; created_at: string }>>([]);
  const [events, setEvents] = useState<Array<{ id: string; kind: string; to_status: string | null; created_at: string }>>([]);

  const grouped = useMemo(() => {
    const map = Object.fromEntries(KANBAN_COLUMNS.map((column) => [column, [] as WorkspaceLead[]])) as Record<KanbanColumn, WorkspaceLead[]>;
    for (const lead of leads.data) map[kanbanColumn(lead.status)].push(lead);
    return map;
  }, [leads.data]);

  useEffect(() => {
    if (!openId) return;
    void authedFetch(`/api/workspace/leads/${openId}/notes`).then(async (res) => {
      if (!res?.ok) return;
      const body = await res.json();
      setNotes(body.notes ?? []);
      setEvents(body.events ?? []);
    });
  }, [openId]);

  async function move(id: string, status: KanbanColumn) {
    await authedFetch('/api/workspace/leads', { method: 'PATCH', body: JSON.stringify({ id, status }) });
    leads.refetch?.();
  }

  async function saveNote() {
    if (!openId || note.trim().length < 1) return;
    await authedFetch(`/api/workspace/leads/${openId}/notes`, { method: 'POST', body: JSON.stringify({ body: note.trim() }) });
    setNote('');
    const res = await authedFetch(`/api/workspace/leads/${openId}/notes`);
    if (res?.ok) {
      const body = await res.json();
      setNotes(body.notes ?? []);
      setEvents(body.events ?? []);
    }
  }

  return (
    <section className="mb-6 rounded-[28px] border border-[#E7E3DC] bg-white p-5">
      <h2 className="font-display text-2xl font-semibold tracking-tight">{copy.title}</h2>
      <p className="mt-2 text-sm text-[#736E66]">{copy.lead}</p>
      {leads.loading ? <p className="mt-4 text-sm text-[#736E66]">{copy.loading}</p> : null}
      {!leads.loading && leads.auth !== 'authenticated' ? <p className="mt-4 text-sm text-[#736E66]">{copy.signedOut}</p> : null}
      {!leads.loading && leads.auth === 'authenticated' && leads.data.length === 0 ? (
        <p className="mt-4 text-sm text-[#736E66]">{copy.empty}</p>
      ) : null}
      {!leads.loading && leads.auth === 'authenticated' && leads.data.length > 0 ? (
        <div className="mt-4 grid gap-3 md:grid-cols-3 xl:grid-cols-6">
          {KANBAN_COLUMNS.map((column) => (
            <div key={column} className="rounded-[20px] bg-[#FAF9F6] p-3">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#736E66]">{KANBAN_LABELS[column][loc]}</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums">{formatNumber(grouped[column].length, loc)}</p>
              <ul className="mt-3 space-y-2">
                {grouped[column].map((lead) => (
                  <li key={lead.id} className="rounded-2xl border border-[#E7E3DC] bg-white p-2">
                    <button type="button" className="w-full text-start" onClick={() => setOpenId(lead.id)}>
                      <p className="text-xs font-semibold">{lead.name ?? '—'}</p>
                      <p className="text-[11px] text-[#736E66]">{lead.interest ?? lead.source}</p>
                      <p className="text-[11px] font-semibold tabular-nums">
                        {lead.scoreBand ?? '—'} · {lead.leadScore}/100
                      </p>
                      {lead.scoreReason ? <p className="text-[11px] text-[#736E66]">{lead.scoreReason}</p> : null}
                      {lead.notes ? <p className="mt-1 text-[11px] leading-relaxed text-[#5C5852]">{lead.notes}</p> : null}
                      {lead.suggestedReply ? <p className="mt-1 text-[11px] text-[#5C5852]">{lead.suggestedReply}</p> : null}
                    </button>
                    <select
                      aria-label={copy.move}
                      className="mt-2 w-full rounded-full border border-[#E7E3DC] px-2 py-1 text-[11px]"
                      value={column}
                      onChange={(event) => void move(lead.id, event.target.value as KanbanColumn)}
                    >
                      {KANBAN_COLUMNS.map((status) => (
                        <option key={status} value={status}>
                          {KANBAN_LABELS[status][loc]}
                        </option>
                      ))}
                    </select>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : null}

      {openId ? (
        <div className="mt-5 rounded-[20px] border border-[#E7E3DC] p-4">
          <p className="text-sm font-semibold">{copy.notes}</p>
          <ul className="mt-2 space-y-1 text-sm text-[#5C5852]">
            {notes.length === 0 ? <li>—</li> : notes.map((item) => <li key={item.id}>{item.body}</li>)}
          </ul>
          <div className="mt-3 flex gap-2">
            <input
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder={copy.addNote}
              className="flex-1 rounded-full border border-[#E7E3DC] px-3 py-2 text-sm"
            />
            <button type="button" onClick={() => void saveNote()} className="inline-flex min-h-11 items-center rounded-full bg-[#111111] px-4 text-sm font-semibold text-white">
              {copy.save}
            </button>
          </div>
          <p className="mt-4 text-sm font-semibold">{copy.history}</p>
          <ul className="mt-2 space-y-1 text-xs text-[#736E66]">
            {events.length === 0 ? <li>—</li> : events.map((item) => (
              <li key={item.id}>
                {item.kind} {item.to_status ?? ''} · {item.created_at.slice(0, 16).replace('T', ' ')}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
