import Link from 'next/link';
import { getConversations, getLeads, getPreviewDemos, getProperties } from '@/lib/data';
import { scoreBand } from '@/lib/lead-score';
import { StatusPill } from '@/components/admin/StatusPill';

export const dynamic = 'force-dynamic';

/** Overview /admin — KPIs + pipeline leads. Mode démo sans auth (NEXT_PUBLIC_ADMIN_DEMO),
 *  sinon auth Supabase à configurer (voir README). */
export default async function AdminHome() {
  const [leads, conversations, properties, previews] = await Promise.all([
    getLeads(),
    getConversations(),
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
    { label: 'Démos Trojan', value: previews.length, href: '/admin/previews' }
  ];

  return (
    <div className="space-y-10">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl">Overview</h1>
          <p className="text-[12.5px] text-slate mt-1">Pipeline de commercialisation — temps réel.</p>
        </div>
        <span className="text-[10px] uppercase tracking-[0.18em] px-2.5 py-1.5 rounded-[2px] border border-brass/30 text-brass">
          {process.env.NEXT_PUBLIC_ADMIN_DEMO === 'true' ? 'Mode démo' : 'Connecté'}
        </span>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-3">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="rounded-[4px] border border-limestone/12 bg-charcoal p-6 hover:border-brass/35 transition-colors">
            <p className="text-[10.5px] uppercase tracking-[0.18em] text-slate mb-2.5">{s.label}</p>
            <p className="text-3xl font-semibold tabular-nums text-alabaster">{s.value}</p>
          </Link>
        ))}
      </div>

      {/* Pipeline */}
      <section>
        <h2 className="font-display text-xl mb-5">Pipeline — {leads.length} leads</h2>
        <div className="rounded-[4px] border border-limestone/12 bg-charcoal overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="text-left text-[10px] uppercase tracking-[0.16em] text-slate border-b border-limestone/10">
                <th className="px-5 py-3.5 font-medium">Lead</th>
                <th className="px-5 py-3.5 font-medium">Source</th>
                <th className="px-5 py-3.5 font-medium">Score</th>
                <th className="px-5 py-3.5 font-medium">Statut</th>
                <th className="px-5 py-3.5 font-medium hidden md:table-cell">Intérêt</th>
              </tr>
            </thead>
            <tbody>
              {leads.slice(0, 8).map((l) => {
                const band = scoreBand(l.lead_score);
                return (
                  <tr key={l.id} className="border-b border-limestone/6 last:border-0 hover:bg-charcoal-2/60 transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="text-alabaster">{l.name ?? '—'}</p>
                      <p className="text-[11px] text-slate">{l.phone ?? l.email ?? ''}</p>
                    </td>
                    <td className="px-5 py-3.5 text-slate">{l.source}</td>
                    <td className="px-5 py-3.5">
                      <span className={`tabular-nums font-semibold ${band === 'hot' ? 'text-brass' : band === 'warm' ? 'text-alabaster' : 'text-slate'}`}>
                        {l.lead_score}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusPill status={l.status} />
                    </td>
                    <td className="px-5 py-3.5 text-slate hidden md:table-cell max-w-64 truncate">{l.interest ?? '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <Link href="/admin/leads" className="mt-4 inline-block text-[12px] uppercase tracking-[0.16em] text-brass link-quiet">
          Voir tous les leads →
        </Link>
      </section>
    </div>
  );
}
