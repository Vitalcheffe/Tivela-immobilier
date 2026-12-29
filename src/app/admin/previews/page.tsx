import { redirect } from 'next/navigation';
import { getPreviewDemos } from '@/lib/data';
import { isAdminAuthenticated } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

export default async function AdminPreviewsPage() {
  if (!(await isAdminAuthenticated())) redirect('/admin/login');
  const demos = await getPreviewDemos();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Previews Studio</h1>
        <p className="text-sm text-muted mt-1">Pages privées pour les promoteurs — lien + token.</p>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {demos.map((d) => {
          const url = `/preview/${d.slug}?token=${d.token}`;
          return (
            <article key={d.id} className="card p-6 space-y-4">
              <div>
                <p className="font-bold text-lg">{d.developer_name}</p>
                <p className="text-sm text-muted">{d.developer_role}</p>
              </div>
              <p className="text-sm">{d.project_name}</p>
              <code className="block rounded-lg bg-surface border border-line px-3 py-2 text-xs break-all">{url}</code>
              <a href={url} target="_blank" rel="noopener noreferrer" className="btn-secondary w-full">Ouvrir la démo →</a>
            </article>
          );
        })}
      </div>
    </div>
  );
}
