'use client';

import { Link } from '@/i18n/navigation';
import { formatNumber } from '@/lib/currency';
import { useWorkspaceLeads, type WorkspaceLead } from '@/lib/workspace-api';

type Locale = 'fr' | 'en' | 'ar';

const STATUSES: WorkspaceLead['status'][] = ['new', 'contacted', 'visit', 'offer', 'won', 'lost'];

const COPY = {
  fr: {
    title: 'Pipeline des leads',
    lead: 'Chaque colonne compte uniquement les leads renvoyés par le compte connecté.',
    signedOut: 'Connectez-vous pour voir le pipeline réel.',
    login: 'Connexion',
    empty: 'Aucun lead dans ce compte pour l’instant.',
    loading: 'Chargement des leads…',
    budget: 'Budget',
    statuses: { new: 'Nouveau', contacted: 'Contacté', qualified: 'Qualifié', visit: 'Visite', offer: 'Offre', won: 'Gagné', lost: 'Perdu', closed: 'Clos' }
  },
  en: {
    title: 'Lead pipeline',
    lead: 'Each column counts only the leads returned for the signed-in account.',
    signedOut: 'Sign in to see the real pipeline.',
    login: 'Sign in',
    empty: 'No lead on this account yet.',
    loading: 'Loading leads…',
    budget: 'Budget',
    statuses: { new: 'New', contacted: 'Contacted', qualified: 'Qualified', visit: 'Visit', offer: 'Offer', won: 'Won', lost: 'Lost', closed: 'Closed' }
  },
  ar: {
    title: 'مسار العملاء',
    lead: 'يعد كل عمود فقط العملاء الذين يعيدهم الحساب المتصل.',
    signedOut: 'سجّلوا الدخول لرؤية المسار الحقيقي.',
    login: 'دخول',
    empty: 'لا عميل في هذا الحساب بعد.',
    loading: 'جار تحميل العملاء…',
    budget: 'الميزانية',
    statuses: { new: 'جديد', contacted: 'تم التواصل', qualified: 'مؤهل', visit: 'زيارة', offer: 'عرض', won: 'رابح', lost: 'ضائع', closed: 'مغلق' }
  }
} as const;

function asLocale(locale: string): Locale {
  return locale === 'en' || locale === 'ar' ? locale : 'fr';
}

export function LeadPipeline({ locale }: { locale: string }) {
  const loc = asLocale(locale);
  const copy = COPY[loc];
  const leads = useWorkspaceLeads();

  return (
    <section className="mb-4 rounded-[28px] border border-[#E7E3DC] bg-white p-5">
      <h2 className="font-display text-2xl font-semibold tracking-tight">{copy.title}</h2>
      <p className="mt-2 text-sm text-[#736E66]">{copy.lead}</p>
      {leads.loading ? <p className="mt-4 text-sm text-[#736E66]">{copy.loading}</p> : null}
      {!leads.loading && leads.auth !== 'authenticated' ? (
        <div className="mt-4">
          <p className="text-sm text-[#736E66]">{copy.signedOut}</p>
          <Link href="/login" className="mt-3 inline-flex inline-flex min-h-11 items-center rounded-full bg-[#111111] px-4 text-sm font-semibold text-white">{copy.login}</Link>
        </div>
      ) : null}
      {!leads.loading && leads.auth === 'authenticated' && leads.data.length === 0 ? (
        <p className="mt-4 text-sm text-[#736E66]">{copy.empty}</p>
      ) : null}
      {!leads.loading && leads.auth === 'authenticated' && leads.data.length > 0 ? (
        <div className="mt-4 grid gap-3 md:grid-cols-5">
          {STATUSES.map((status) => {
            const rows = leads.data.filter((lead) => lead.status === status);
            return (
              <div key={status} className="rounded-[20px] bg-[#FAF9F6] p-3">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#736E66]">{copy.statuses[status]}</p>
                <p className="mt-1 text-2xl font-semibold tabular-nums">{formatNumber(rows.length, loc)}</p>
                <ul className="mt-3 space-y-2">
                  {rows.slice(0, 4).map((lead) => (
                    <li key={lead.id} className="text-xs">
                      <p className="font-semibold">{lead.name ?? '—'}</p>
                      <p className="text-[#736E66]">
                        {lead.budget ? `${copy.budget} ${formatNumber(lead.budget, loc)} ${lead.currency ?? ''}` : lead.interest ?? lead.source}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}
