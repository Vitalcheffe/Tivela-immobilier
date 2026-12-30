import { redirect } from 'next/navigation';
import { getAdminConversations } from '@/lib/data';
import { isAdminAuthenticated } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

export default async function AdminConversationsPage() {
  if (!(await isAdminAuthenticated())) redirect('/admin/login');
  const { conversations, sample } = await getAdminConversations();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Conversations</h1>
        <p className="text-sm text-muted mt-1">
          {conversations.length} conversations concierge réelles.
          {sample ? ' Service role absent : liste vide.' : ''}
        </p>
      </div>
      {conversations.length === 0 ? (
        <p className="tivela-os-empty text-sm">Aucune conversation réelle pour l’instant.</p>
      ) : null}
      <div className="grid gap-5 lg:grid-cols-2">
        {conversations.map((c) => (
          <article key={c.id} className="card p-5">
            <header className="mb-4">
              <p className="font-medium">{c.lead_phone ?? 'Visiteur web'}</p>
              <p className="text-xs text-muted mt-0.5">
                {c.channel === 'whatsapp' ? 'WhatsApp' : 'Web'} · {c.language.toUpperCase()}
              </p>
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
