'use client';

import { useEffect, useState } from 'react';
import { authedFetch } from '@/lib/workspace-api';

const STATUSES = ['new', 'contacted', 'qualified', 'visit', 'closed'] as const;

interface LeadRow {
  id: string;
  name: string | null;
  status: string;
  source: string;
}

export function LeadStatusDesk({ locale }: { locale: string }) {
  const fr = locale !== 'en' && locale !== 'ar';
  const ar = locale === 'ar';
  const [leads, setLeads] = useState<LeadRow[]>([]);

  async function load() {
    const res = await authedFetch('/api/workspace/leads');
    if (!res?.ok) return;
    const body = await res.json();
    setLeads(body.leads ?? []);
  }

  useEffect(() => {
    void load();
  }, []);

  async function move(id: string, status: string) {
    await authedFetch('/api/workspace/leads', { method: 'PATCH', body: JSON.stringify({ id, status }) });
    await load();
  }

  if (leads.length === 0) return null;

  return (
    <section className="mb-6 rounded-[28px] border border-[#E7E3DC] bg-white p-5">
      <h2 className="font-display text-2xl tracking-tight">{fr ? 'Pipeline des leads' : ar ? 'مسار العملاء المحتملين' : 'Lead pipeline'}</h2>
      <p className="mt-1 text-sm text-[#736E66]">
        {fr ? 'Un lead non traité depuis 24 h déclenche un rappel e-mail.' : ar ? 'العميل المحتمل دون متابعة لمدة 24 ساعة يستدعي تذكيرًا بالبريد.' : 'A lead untouched for 24 hours triggers an email reminder.'}
      </p>
      <ul className="mt-4 space-y-2">
        {leads.map((lead) => (
          <li key={lead.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E7E3DC] px-3 py-2">
            <span className="text-sm">{lead.name || lead.source}</span>
            <select
              value={lead.status}
              onChange={(event) => void move(lead.id, event.target.value)}
              className="rounded-full border border-[#E7E3DC] px-2 py-1 text-xs"
            >
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </li>
        ))}
      </ul>
    </section>
  );
}
