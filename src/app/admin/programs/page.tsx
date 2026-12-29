import Link from 'next/link';
import { getProperties } from '@/lib/data';
import { CATEGORY_LABELS, STATUS_LABELS, cityLabel } from '@/lib/constants';
import { formatPrice } from '@/lib/currency';

export const dynamic = 'force-dynamic';

/** CRUD Programmes — lecture en démo ; écriture via Supabase (voir README). */
export default async function AdminProgramsPage() {
  const properties = await getProperties();

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl">Programmes</h1>
          <p className="text-[12.5px] text-slate mt-1">{properties.length} programmes et biens dans la collection.</p>
        </div>
        <span className="text-[10px] uppercase tracking-[0.18em] px-2.5 py-1.5 rounded-[2px] border border-limestone/20 text-slate">
          CRUD via Supabase
        </span>
      </div>

      <div className="rounded-[4px] border border-limestone/12 bg-charcoal overflow-x-auto">
        <table className="w-full text-[13px] min-w-[880px]">
          <thead>
            <tr className="text-left text-[10px] uppercase tracking-[0.16em] text-slate border-b border-limestone/10">
              <th className="px-5 py-3.5 font-medium">Titre</th>
              <th className="px-5 py-3.5 font-medium">Ville</th>
              <th className="px-5 py-3.5 font-medium">Catégorie</th>
              <th className="px-5 py-3.5 font-medium">Statut</th>
              <th className="px-5 py-3.5 font-medium">Prix</th>
              <th className="px-5 py-3.5 font-medium">Rendement</th>
              <th className="px-5 py-3.5 font-medium">Livraison</th>
              <th className="px-5 py-3.5 font-medium">Voir</th>
            </tr>
          </thead>
          <tbody>
            {properties.map((p) => (
              <tr key={p.id} className="border-b border-limestone/6 last:border-0 hover:bg-charcoal-2/60 transition-colors">
                <td className="px-5 py-3.5">
                  <p className="text-alabaster">{p.title_fr}</p>
                  <p className="text-[11px] text-slate">{p.slug}</p>
                </td>
                <td className="px-5 py-3.5 text-slate">{cityLabel(p.city, 'fr')}</td>
                <td className="px-5 py-3.5 text-slate">{CATEGORY_LABELS[p.category].fr}</td>
                <td className="px-5 py-3.5 text-slate">{STATUS_LABELS[p.status].fr}</td>
                <td className="px-5 py-3.5 text-alabaster tabular-nums whitespace-nowrap">
                  {formatPrice(p.base_price, p.currency, 'MAD', 'fr', undefined, { compact: true })}
                </td>
                <td className="px-5 py-3.5 text-brass tabular-nums">{p.estimated_yield.toFixed(1)}%</td>
                <td className="px-5 py-3.5 text-slate whitespace-nowrap">{p.delivery}</td>
                <td className="px-5 py-3.5">
                  <Link href={`/fr/collection/${p.slug}`} className="text-brass text-[12px] link-quiet">
                    Ouvrir →
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
