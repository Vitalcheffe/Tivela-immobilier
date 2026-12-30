'use client';

import { useEffect, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { authedFetch } from '@/lib/workspace-api';

type Locale = 'fr' | 'en' | 'ar';

const COPY = {
  fr: {
    title: 'Facturation',
    plan: 'Plan actuel',
    seats: 'Sièges',
    listings: 'Annonces',
    programmes: 'Programmes',
    invoices: 'Factures',
    empty: 'Aucune facture. Les paiements en ligne restent fermés tant que les clés Stripe / CMI ne sont pas fournies.',
    plans: 'Voir les tarifs',
    off: 'Paiement en ligne désactivé'
  },
  en: {
    title: 'Billing',
    plan: 'Current plan',
    seats: 'Seats',
    listings: 'Listings',
    programmes: 'Programmes',
    invoices: 'Invoices',
    empty: 'No invoice yet. Online payment stays closed until Stripe / CMI keys are provided.',
    plans: 'See pricing',
    off: 'Online payment disabled'
  },
  ar: {
    title: 'الفوترة',
    plan: 'الباقة الحالية',
    seats: 'المقاعد',
    listings: 'الإعلانات',
    programmes: 'المشاريع',
    invoices: 'الفواتير',
    empty: 'لا فاتورة بعد. يبقى الدفع الإلكتروني مغلقاً إلى حين توفير مفاتيح Stripe / CMI.',
    plans: 'عرض الأسعار',
    off: 'الدفع الإلكتروني معطّل'
  }
} as const;

export function BillingPanel({ locale }: { locale: string }) {
  const loc: Locale = locale === 'en' || locale === 'ar' ? locale : 'fr';
  const copy = COPY[loc];
  const [data, setData] = useState<{
    planId: string;
    limits: { seats: number | null; listingLimit: number | null; programmeLimit: number | null };
    invoices: Array<{ id: string; amount_mad: number; status: string; issued_at: string }>;
    paymentsEnabled: boolean;
  } | null>(null);

  useEffect(() => {
    void authedFetch('/api/workspace/billing').then(async (res) => {
      if (res?.ok) setData(await res.json());
    });
  }, []);

  if (!data) return null;

  return (
    <section className="mb-6 rounded-[28px] border border-[#E7E3DC] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-semibold tracking-tight">{copy.title}</h2>
        <Link href="/tarifs" className="text-sm font-semibold underline underline-offset-4">
          {copy.plans}
        </Link>
      </div>
      <dl className="mt-4 grid gap-3 sm:grid-cols-4">
        <div>
          <dt className="text-[11px] uppercase tracking-[0.12em] text-[#736E66]">{copy.plan}</dt>
          <dd className="mt-1 font-semibold">{data.planId}</dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-[0.12em] text-[#736E66]">{copy.seats}</dt>
          <dd className="mt-1 font-semibold tabular-nums">{data.limits.seats ?? '—'}</dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-[0.12em] text-[#736E66]">{copy.listings}</dt>
          <dd className="mt-1 font-semibold tabular-nums">{data.limits.listingLimit ?? '—'}</dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-[0.12em] text-[#736E66]">{copy.programmes}</dt>
          <dd className="mt-1 font-semibold tabular-nums">{data.limits.programmeLimit ?? '—'}</dd>
        </div>
      </dl>
      {!data.paymentsEnabled ? <p className="mt-3 text-xs text-[#736E66]">{copy.off}</p> : null}
      <p className="mt-4 text-sm font-semibold">{copy.invoices}</p>
      {data.invoices.length === 0 ? <p className="mt-2 text-sm text-[#736E66]">{copy.empty}</p> : null}
      <ul className="mt-2 space-y-1 text-sm">
        {data.invoices.map((invoice) => (
          <li key={invoice.id} className="flex justify-between gap-3">
            <span>{invoice.issued_at.slice(0, 10)}</span>
            <span className="tabular-nums">
              {invoice.amount_mad} MAD · {invoice.status}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
