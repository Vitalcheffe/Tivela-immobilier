import { getPreviewDemos } from '@/lib/data';

export const dynamic = 'force-dynamic';

export default async function AdminPreviewsPage() {
  const demos = await getPreviewDemos();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl">Chevaux de Troie</h1>
        <p className="text-[12.5px] text-slate mt-1">
          Pages de démonstration privées générées pour les promoteurs prospects — lien + token à transmettre en rendez-vous.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {demos.map((d) => {
          const url = `/preview/${d.slug}?token=${d.token}`;
          return (
            <article key={d.id} className="rounded-[4px] border border-limestone/12 bg-charcoal p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-display text-xl text-alabaster">{d.developer_name}</p>
                  <p className="text-[11.5px] text-slate mt-0.5">{d.developer_role}</p>
                </div>
                <span className="w-3 h-3 rounded-full shrink-0 mt-1" style={{ background: d.accent_color }} />
              </div>

              <div className="rounded-[3px] bg-obsidian/70 border border-limestone/10 px-4 py-3">
                <p className="text-[9.5px] uppercase tracking-[0.18em] text-slate mb-1.5">Projet mis en scène</p>
                <p className="text-[14px] text-alabaster">{d.project_name}</p>
              </div>

              <div className="text-[12px] text-slate">
                <p className="text-[9.5px] uppercase tracking-[0.18em] mb-1">Lien privé (iPad)</p>
                <code className="block rounded-[2px] bg-obsidian/70 border border-limestone/10 px-3 py-2.5 text-brass text-[11.5px] break-all">
                  {url}
                </code>
              </div>

              <a href={url} target="_blank" rel="noopener noreferrer" className="btn-ghost-dark !py-2.5 w-full !justify-center">
                Ouvrir la démo →
              </a>
            </article>
          );
        })}
      </div>

      <p className="text-[11.5px] text-slate/70 leading-relaxed">
        Création de nouvelles démos : insérer une ligne dans la table <code className="text-brass">trojan_demos</code> (slug, token, promoteur,
        projet, couleur d&apos;accent, property_slug) — la page /preview/[slug]?token=… est immédiatement disponible.
      </p>
    </div>
  );
}
