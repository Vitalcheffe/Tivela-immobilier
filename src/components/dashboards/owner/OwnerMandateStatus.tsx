'use client';

import { Link } from '@/i18n/navigation';
import { formatNumber } from '@/lib/currency';
import { useWorkspaceMandates } from '@/lib/workspace-api';
import type { DashLocale } from './locale';

const COPY = {
  fr: {
    title: 'Mandats publiés',
    lead: 'Uniquement les mandats renvoyés pour ce compte vendeur.',
    signedOut: 'Connectez-vous pour voir vos mandats publiés.',
    login: 'Connexion',
    empty: 'Aucun mandat publié pour l’instant.',
    publish: 'Publier le bien',
    loading: 'Chargement des mandats…',
    price: 'Prix cible'
  },
  en: {
    title: 'Published mandates',
    lead: 'Only the mandates returned for this seller account.',
    signedOut: 'Sign in to see your published mandates.',
    login: 'Sign in',
    empty: 'No published mandate yet.',
    publish: 'List the property',
    loading: 'Loading mandates…',
    price: 'Target price'
  },
  ar: {
    title: 'التوكيلات المنشورة',
    lead: 'فقط التوكيلات التي يعيدها حساب البائع هذا.',
    signedOut: 'سجّلوا الدخول لرؤية توكيلاتكم المنشورة.',
    login: 'دخول',
    empty: 'لا توكيل منشور بعد.',
    publish: 'نشر العقار',
    loading: 'جار تحميل التوكيلات…',
    price: 'السعر المستهدف'
  }
} as const;

export function OwnerMandateStatus({ locale }: { locale: DashLocale }) {
  const copy = COPY[locale];
  const mandates = useWorkspaceMandates();

  return (
    <section className="rounded-[28px] border border-[#E7E3DC] bg-white p-5 md:p-6">
      <h2 className="font-display text-2xl font-semibold tracking-tight">{copy.title}</h2>
      <p className="mt-2 text-sm text-[#736E66]">{copy.lead}</p>
      {mandates.loading ? <p className="mt-4 text-sm text-[#736E66]">{copy.loading}</p> : null}
      {!mandates.loading && mandates.auth !== 'authenticated' ? (
        <div className="mt-4">
          <p className="text-sm text-[#736E66]">{copy.signedOut}</p>
          <Link href="/login" className="mt-3 inline-flex inline-flex min-h-11 items-center rounded-full bg-[#111111] px-4 text-sm font-semibold text-white">{copy.login}</Link>
        </div>
      ) : null}
      {!mandates.loading && mandates.auth === 'authenticated' && mandates.data.length === 0 ? (
        <div className="mt-4">
          <p className="text-sm text-[#736E66]">{copy.empty}</p>
          <Link href="/sell" className="mt-3 inline-flex inline-flex min-h-11 items-center rounded-full bg-[#111111] px-4 text-sm font-semibold text-white">{copy.publish}</Link>
        </div>
      ) : null}
      {!mandates.loading && mandates.auth === 'authenticated' && mandates.data.length > 0 ? (
        <ul className="mt-4 space-y-3">
          {mandates.data.map((mandate) => (
            <li key={mandate.id} className="rounded-[20px] bg-[#FAF9F6] px-4 py-3 text-sm">
              <p className="font-semibold">{mandate.city} · {mandate.propertyType}</p>
              <p className="mt-1 text-[#736E66]">
                {copy.price} · {formatNumber(mandate.targetPrice, locale)} · {mandate.status} · {formatNumber(mandate.pitchesIn, locale)}
              </p>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
