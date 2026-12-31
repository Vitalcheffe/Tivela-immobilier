'use client';

import { Link } from '@/i18n/navigation';
import { ArrowUpRight, Eye, Users } from 'lucide-react';

/* ------------------------------------------------------------------ */
/* Paywall par valeur prouvée : quand le plan est atteint, on ne dit   */
/* pas seulement « impossible » — on rappelle ce que le compte a       */
/* produit (annonces actives, vues, leads) et on propose l'offre       */
/* supérieure. Les chiffres viennent des métriques réelles du compte.  */
/* ------------------------------------------------------------------ */

type Locale = 'fr' | 'en' | 'ar';

const COPY = {
  fr: {
    listingTitle: 'Plafond d’annonces atteint',
    programmeTitle: 'Plafond de programmes atteint',
    listingBody: (count: number, limit: number) =>
      `Votre plan autorise ${limit} annonces actives — vous en avez ${count}. Passez à l’offre supérieure pour publier sans limite.`,
    programmeBody: (count: number, limit: number) =>
      `Votre plan autorise ${limit} programmes — vous en avez ${count}. Passez à l’offre promoteur pour continuer.`,
    views: 'vues sur vos annonces (30 jours)',
    leads: 'leads reçus (30 jours)',
    cta: 'Voir les offres',
    note: 'Vos annonces existantes restent en ligne, quelle que soit votre décision.'
  },
  en: {
    listingTitle: 'Listing cap reached',
    programmeTitle: 'Programme cap reached',
    listingBody: (count: number, limit: number) =>
      `Your plan allows ${limit} active listings — you have ${count}. Upgrade to keep publishing without limits.`,
    programmeBody: (count: number, limit: number) =>
      `Your plan allows ${limit} programmes — you have ${count}. Upgrade to the developer plan to continue.`,
    views: 'views on your listings (30 days)',
    leads: 'leads received (30 days)',
    cta: 'See plans',
    note: 'Your existing listings stay online whatever you decide.'
  },
  ar: {
    listingTitle: 'بلغتَ الحد الأقصى للإعلانات',
    programmeTitle: 'بلغتَ الحد الأقصى للمشاريع',
    listingBody: (count: number, limit: number) =>
      `خطتك تسمح بـ ${limit} إعلانًا نشطًا — لديك ${count}. انتقل إلى العرض الأعلى للنشر بلا حدود.`,
    programmeBody: (count: number, limit: number) =>
      `خطتك تسمح بـ ${limit} مشاريع — لديك ${count}. انتقل إلى خطة المطورين للمتابعة.`,
    views: 'مشاهدة لإعلاناتك (30 يومًا)',
    leads: 'عميلًا محتملاً استلمته (30 يومًا)',
    cta: 'اطّلع على العروض',
    note: 'إعلاناتك الحالية تبقى على الإنترنت أيًا كان قرارك.'
  }
} as const;

export function LimitReachedCard({
  mode,
  locale,
  currentCount,
  limit,
  views30d,
  leads30d
}: {
  mode: 'listing' | 'programme';
  locale: Locale | string;
  currentCount: number;
  limit: number;
  views30d: number | null;
  leads30d: number | null;
}) {
  const lang: Locale = locale === 'ar' ? 'ar' : locale === 'en' ? 'en' : 'fr';
  const copy = COPY[lang];
  const title = mode === 'listing' ? copy.listingTitle : copy.programmeTitle;
  const body =
    mode === 'listing'
      ? copy.listingBody(currentCount, limit)
      : copy.programmeBody(currentCount, limit);

  return (
    <div className="rounded-[24px] border border-[#111111] bg-white p-5 md:p-6" role="alert">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#736E66]">{title}</p>
          <p className="mt-2 text-sm leading-relaxed">{body}</p>
        </div>
        <Link
          href="/tarifs"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#111111] px-5 text-sm font-semibold text-white"
        >
          {copy.cta} <ArrowUpRight size={14} />
        </Link>
      </div>

      {views30d != null || leads30d != null ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {views30d != null ? (
            <div className="flex items-center gap-3 rounded-2xl bg-[#FAF9F6] px-4 py-3">
              <Eye size={16} className="shrink-0 text-[#736E66]" aria-hidden />
              <p className="text-sm">
                <b className="tabular-nums">{views30d.toLocaleString('fr-FR')}</b>{' '}
                <span className="text-[#736E66]">{copy.views}</span>
              </p>
            </div>
          ) : null}
          {leads30d != null ? (
            <div className="flex items-center gap-3 rounded-2xl bg-[#FAF9F6] px-4 py-3">
              <Users size={16} className="shrink-0 text-[#736E66]" aria-hidden />
              <p className="text-sm">
                <b className="tabular-nums">{leads30d.toLocaleString('fr-FR')}</b>{' '}
                <span className="text-[#736E66]">{copy.leads}</span>
              </p>
            </div>
          ) : null}
        </div>
      ) : null}

      <p className="mt-3 text-xs text-[#8A857D]">{copy.note}</p>
    </div>
  );
}
