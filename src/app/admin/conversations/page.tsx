import { getConversations } from '@/lib/data';

export const dynamic = 'force-dynamic';

export default async function AdminConversationsPage() {
  const conversations = await getConversations();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl">Conversations</h1>
        <p className="text-[12.5px] text-slate mt-1">
          {conversations.length} conversations concierge (web + WhatsApp) — lecture complète.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {conversations.map((c) => (
          <article key={c.id} className="rounded-[4px] border border-limestone/12 bg-charcoal p-5 md:p-6">
            <header className="flex items-center justify-between gap-3 mb-4">
              <div>
                <p className="text-[12.5px] text-alabaster">{c.lead_phone ?? 'Visiteur web'}</p>
                <p className="text-[11px] text-slate mt-0.5">
                  {c.channel === 'whatsapp' ? 'WhatsApp' : 'Web'} · {c.language.toUpperCase()} ·{' '}
                  {new Date(c.created_at).toLocaleString('fr-FR', { timeZone: 'UTC' })}
                </p>
              </div>
              <span className="w-2 h-2 rounded-full bg-brass/70 shrink-0" title="Terminée" />
            </header>

            <div className="space-y-2.5 max-h-72 overflow-y-auto pe-1">
              {c.messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-start' : 'justify-end'}`}>
                  <div
                    className={`max-w-[85%] px-3 py-2 text-[12.5px] leading-relaxed rounded-[4px] border ${
                      m.role === 'user'
                        ? 'bg-obsidian/70 border-limestone/10 text-alabaster/85'
                        : 'bg-brass/10 border-brass/25 text-alabaster'
                    }`}
                  >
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
