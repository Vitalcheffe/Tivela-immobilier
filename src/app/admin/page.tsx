import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAdminConversations, getAdminLeads, getPreviewDemos, getProperties } from '@/lib/data';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { scoreBand } from '@/lib/lead-score';
import { StatusPill } from '@/components/admin/StatusPill';

export const dynamic = 'force-dynamic';

export default async function AdminHome() {
  if (!(await isAdminAuthenticated())) redirect('/admin/login');

  const [{ leads, sample }, { conversations }, properties, previews] = await Promise.all([
    getAdminLeads(),
    getAdminConversations(),
    getProperties(),
    getPreviewDemos()
  ]);

  const hot = leads.filter((l) => l.lead_score >= 70);
  const avg = leads.length ? Math.round(leads.reduce((s, l) => s + l.lead_score, 0) / leads.length) : 0;

  const stats = [
    { label: 'Leads totaux', value: leads.length, href: '/admin/leads' },
    { label: 'Leads chauds (≥70)', value: hot.length, href: '/admin/leads' },
    { label: 'Score moyen', value: avg, href: '/admin/leads' },
    { label: 'Conversations IA', value: conversations.length, href: '/admin/conversations' },
    { label: 'Programmes', value: properties.length, href: '/admin/programs' },
    { label: 'Démos preview', value: previews.length, href: '/admin/previews' }
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Overview</h1>
          <p className="text-sm text-muted mt-1">Pipeline de commercialisation.</p>
        </div>
        {sample ? <span className="text-xs px-2.5 py-1.5 rounded-lg bg-amber-50 text-amber-900 border border-amber-200">Données d’exemple — Supabase non configuré</span> : <span className="text-xs px-2.5 py-1.5 rounded-lg bg-yield-soft text-yield">Connecté</span>}
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-3">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="card p-5 hover:shadow-lift">
            <p className="text-xs uppercase tracking-wide text-muted mb-2">{s.label}</p>
            <p className="text-3xl font-bold tabular-nums">{s.value}</p>
          </Link>
        ))}
      </div>

      <section>
        <h2 className="text-xl font-bold mb-4">Pipeline — {leads.length} leads</h2>
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-muted border-b border-line">
                <th className="px-5 py-3">Lead</th>
                <th className="px-5 py-3">Source</th>
                <th className="px-5 py-3">Score</th>
                <th className="px-5 py-3">Statut</th>
              </tr>
            </thead>
            <tbody>
              {leads.slice(0, 8).map((l) => {
                const band = scoreBand(l.lead_score);
                return (
                  <tr key={l.id} className="border-b border-line last:border-0">
                    <td className="px-5 py-3">
                      <p className="font-medium">{l.name ?? '—'}</p>
                      <p className="text-xs text-muted">{l.phone ?? l.email ?? ''}</p>
                    </td>
                    <td className="px-5 py-3 text-muted">{l.source}</td>
                    <td className="px-5 py-3">
                      <span className={`tabular-nums font-semibold ${band === 'hot' ? 'text-brand' : ''}`}>{l.lead_score}</span>
                    </td>
                    <td className="px-5 py-3"><StatusPill status={l.status} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
