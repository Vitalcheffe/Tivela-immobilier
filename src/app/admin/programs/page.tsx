import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getProperties } from '@/lib/data';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { CATEGORY_LABELS, STATUS_LABELS, cityLabel } from '@/lib/constants';
import { formatPrice } from '@/lib/currency';

export const dynamic = 'force-dynamic';

export default async function AdminProgramsPage() {
  if (!(await isAdminAuthenticated())) redirect('/admin/login');
  const properties = await getProperties();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Programmes</h1>
        <p className="text-sm text-muted mt-1">{properties.length} programmes et biens dans la collection.</p>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm min-w-[880px]">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wide text-muted border-b border-line">
              <th className="px-5 py-3">Titre</th>
              <th className="px-5 py-3">Ville</th>
              <th className="px-5 py-3">Catégorie</th>
              <th className="px-5 py-3">Statut</th>
              <th className="px-5 py-3">Prix</th>
              <th className="px-5 py-3">Rendement</th>
              <th className="px-5 py-3">Voir</th>
            </tr>
          </thead>
          <tbody>
            {properties.map((p) => (
              <tr key={p.id} className="border-b border-line last:border-0">
                <td className="px-5 py-3">
                  <p className="font-medium">{p.title_fr}</p>
                  <p className="text-xs text-muted">{p.slug}</p>
                </td>
                <td className="px-5 py-3 text-muted">{cityLabel(p.city, 'fr')}</td>
                <td className="px-5 py-3 text-muted">{CATEGORY_LABELS[p.category].fr}</td>
                <td className="px-5 py-3 text-muted">{STATUS_LABELS[p.status].fr}</td>
                <td className="px-5 py-3 tabular-nums whitespace-nowrap">{formatPrice(p.base_price, p.currency, 'MAD', 'fr', undefined, { compact: true })}</td>
                <td className="px-5 py-3 text-brand tabular-nums">{p.estimated_yield.toFixed(1)}%</td>
                <td className="px-5 py-3">
                  <Link href={`/fr/collection/${p.slug}`} className="text-brand text-sm">Ouvrir →</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {properties.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted">
            Aucun bien réel publié — publiez depuis le command center pour alimenter la collection.
          </p>
        ) : null}
      </div>
    </div>
  );
}
