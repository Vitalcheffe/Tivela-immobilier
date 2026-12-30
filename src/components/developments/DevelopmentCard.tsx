'use client';

import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { formatNumber } from '@/lib/currency';
import { paymentPlanSummary, programmeCityLabel, programmeStatusLabel, programmeTitle, type OffPlanProgramme, type ProgrammeLocale } from '@/lib/programmes';
import { HUB_COPY } from '@/components/developments/copy';

export function DevelopmentCard({
  locale,
  programme,
  active = false,
  onHover
}: {
  locale: ProgrammeLocale;
  programme: OffPlanProgramme;
  active?: boolean;
  onHover?: (slug: string | null) => void;
}) {
  const t = HUB_COPY[locale];
  const title = programmeTitle(programme, locale);
  const plan = paymentPlanSummary(programme.paymentPlan, locale);
  return (
    <article
      onMouseEnter={() => onHover?.(programme.slug)}
      onMouseLeave={() => onHover?.(null)}
      className={`group overflow-hidden rounded-[28px] border bg-white transition ${active ? 'border-[#111111]' : 'border-[#E7E3DC]'}`}
    >
      <Link href={`/programmes/${programme.slug}`} className="relative block aspect-[16/10] overflow-hidden">
        <Image
          src={programme.coverSrc}
          alt={title}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover transition duration-700 group-hover:scale-[1.03]"
        />
        <span className="absolute start-3 top-3 rounded-full border border-white/70 bg-white/92 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em]">
          {programmeStatusLabel(programme.status, locale)}
        </span>
      </Link>
      <div className="p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">
          {programme.developerName || (locale === 'en' ? 'Developer to be confirmed' : locale === 'ar' ? 'المطوّر قيد التأكيد' : 'Promoteur à confirmer')}
        </p>
        <h2 className="mt-2 text-xl font-semibold tracking-tight">
          <Link href={`/programmes/${programme.slug}`}>{title}</Link>
        </h2>
        <p className="mt-2 text-sm text-[#5C5852]">
          {programmeCityLabel(programme.city, locale)}
          {programme.zone ? ` · ${programme.zone}` : ''}
        </p>
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {programme.priceFrom != null ? (
            <span className="font-semibold tabular-nums">
              {t.from} {formatNumber(programme.priceFrom, locale)} {programme.currency}
            </span>
          ) : null}
          {programme.delivery ? <span className="text-[#5C5852]">{t.delivery} {programme.delivery}</span> : null}
        </div>
        {plan ? <p className="mt-2 text-xs text-[#5C5852]">{plan}</p> : null}
        {programme.progressPct != null ? (
          <div className="mt-4">
            <div className="h-1 overflow-hidden rounded-full bg-[#E7E3DC]">
              <div className="h-full bg-[#111111]" style={{ width: `${Math.min(100, programme.progressPct)}%` }} />
            </div>
            <p className="mt-1 text-[11px] text-[#5C5852]">{programme.progressPct}%</p>
          </div>
        ) : null}
        <Link href={`/programmes/${programme.slug}`} className="mt-5 inline-flex text-sm font-semibold">
          {t.open}
        </Link>
      </div>
    </article>
  );
}
