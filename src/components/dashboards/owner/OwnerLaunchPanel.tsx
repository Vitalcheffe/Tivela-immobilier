'use client';

import { Link } from '@/i18n/navigation';
import type { DashLocale } from './locale';

const COPY = {
  fr: {
    eyebrow: 'Parcours vendeur',
    title: 'Estimer, puis publier',
    lead: 'La valorisation utilise les médianes de zone publiées. La mise en vente passe par le parcours existant, sans chiffre inventé.',
    estimate: 'Voir l’estimation',
    sell: 'Publier le bien',
    express: 'Vente express',
    cost: 'Calculer le coût d’acquisition côté acheteur'
  },
  en: {
    eyebrow: 'Seller path',
    title: 'Estimate, then list',
    lead: 'The valuation uses published zone medians. Listing goes through the existing flow, with no invented figure.',
    estimate: 'See the estimate',
    sell: 'List the property',
    express: 'Express sale',
    cost: 'See buyer acquisition cost'
  },
  ar: {
    eyebrow: 'مسار البائع',
    title: 'قدّر ثم انشر',
    lead: 'يعتمد التقييم على وسطاء المناطق المنشورة. يتم النشر عبر المسار الحالي دون رقم مختلق.',
    estimate: 'عرض التقدير',
    sell: 'نشر العقار',
    express: 'بيع سريع',
    cost: 'حساب كلفة الاقتناء لدى المشتري'
  }
} as const;

export function OwnerLaunchPanel({ locale }: { locale: DashLocale }) {
  const copy = COPY[locale];
  return (
    <section className="rounded-[28px] border border-[#E7E3DC] bg-white p-5 md:p-6">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#736E66]">{copy.eyebrow}</p>
      <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight">{copy.title}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-[#736E66]">{copy.lead}</p>
      <div className="mt-5 flex flex-wrap gap-2">
        <a href="#owner-estimate" className="inline-flex min-h-11 items-center rounded-full bg-[#111111] px-4 text-sm font-semibold text-white">{copy.estimate}</a>
        <Link href="/sell" className="rounded-full border border-[#E7E3DC] px-4 py-2 text-sm font-semibold">{copy.sell}</Link>
        <Link href="/vendre-express" className="rounded-full border border-[#E7E3DC] px-4 py-2 text-sm font-semibold">{copy.express}</Link>
        <Link href="/simulateur?tab=cout" className="rounded-full border border-[#E7E3DC] px-4 py-2 text-sm font-semibold">{copy.cost}</Link>
      </div>
    </section>
  );
}
