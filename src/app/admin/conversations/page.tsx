import { getAdminConversations, getAdminLeads } from '@/lib/data';
import { requireAdminPage } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

export default async function AdminConversationsPage() {
  await requireAdminPage('content.manage');
  const [{ conversations, sample }, { leads }] = await Promise.all([getAdminConversations(), getAdminLeads()]);
  const assistantLeads = leads.filter((lead) => lead.source === 'assistant' || lead.source === 'concierge').slice(0, 12);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Conversations</h1>
        <p className="text-sm text-muted mt-1">
          {conversations.length} conversations conseiller.
          {sample ? ' Données d’exemple.' : ''}
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Résumés leads assistant</h2>
        {assistantLeads.length === 0 ? (
          <p className="text-sm text-muted">Aucun lead assistant pour le moment.</p>
        ) : (
          <ul className="grid gap-3 lg:grid-cols-2">
            {assistantLeads.map((lead) => (
              <li key={lead.id} className="card p-4">
                <p className="font-medium">{lead.name ?? 'Sans nom'}</p>
                <p className="text-xs text-muted mt-0.5">
                  {lead.source} · score {lead.lead_score}
                  {lead.score_band ? ` · ${lead.score_band}` : ''}
                </p>
                <p className="mt-2 text-sm">{lead.notes || lead.interest || 'Pas encore de résumé.'}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        {conversations.map((c) => (
          <article key={c.id} className="card p-5">
            <header className="mb-4">
              <p className="font-medium">{c.lead_phone ?? 'Visiteur web'}</p>
              <p className="text-xs text-muted mt-0.5">
                {c.channel === 'whatsapp' ? 'WhatsApp' : 'Web'} · {(c.locale || c.language || 'fr').toUpperCase()}
                {c.page_path ? ` · ${c.page_path}` : ''}
              </p>
              {c.summary ? <p className="mt-2 text-sm">{c.summary}</p> : null}
              {c.qualification?.tools?.length ? (
                <p className="mt-1 text-[11px] text-muted">Outils : {c.qualification.tools.join(', ')}</p>
              ) : null}
            </header>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {c.messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-start' : 'justify-end'}`}>
                  <div className={`max-w-[85%] px-3 py-2 text-sm rounded-xl ${m.role === 'user' ? 'bg-surface border border-line' : 'bg-brand-soft'}`}>
                    {m.content}
                  </div>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
