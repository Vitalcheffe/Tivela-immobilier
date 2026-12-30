'use client';

import { MessageCircle } from 'lucide-react';
import type { AgencyLocale } from '@/components/agencies/agency-locale';
import { MagneticLink } from '@/components/agencies/MagneticLink';
import { agencyWhatsAppHref } from '@/components/agencies/agency-dossier';

const COPY = {
  fr: {
    eyebrow: 'Propriétaires',
    title: 'Confier un bien,',
    accent: 'sans diluer le mandat.',
    lead: 'Le tunnel express pré-sélectionne cette maison. WhatsApp ouvre une conversation déjà nommée, sans exposer d’autres agences.',
    mandate: 'Confier un mandat à cette agence',
    whatsapp: 'WhatsApp direct',
    sla: 'Réponse moyenne déclarée'
  },
  en: {
    eyebrow: 'Homeowners',
    title: 'Entrust a home,',
    accent: 'without diluting the mandate.',
    lead: 'The express funnel pre-selects this house. WhatsApp opens a conversation already named, without exposing other agencies.',
    mandate: 'Entrust a mandate to this agency',
    whatsapp: 'Direct WhatsApp',
    sla: 'Declared average response'
  },
  ar: {
    eyebrow: 'المالكون',
    title: 'عهد بالعقار،',
    accent: 'دون تشتيت التفويض.',
    lead: 'المسار السريع يختار هذه الدار مسبقاً. واتساب يفتح محادثة باسم الوكالة، دون كشف وكالات أخرى.',
    mandate: 'عهد بتفويض إلى هذه الوكالة',
    whatsapp: 'واتساب مباشر',
    sla: 'متوسط الرد المعلن'
  }
} as const;

export function AgencyConversionCorridor({
  locale,
  agencyName,
  agencySlug,
  slaHours
}: {
  locale: AgencyLocale;
  agencyName: string;
  agencySlug: string;
  slaHours: number;
}) {
  const t = COPY[locale];
  const hours = locale === 'ar' ? 'س' : 'h';

  return (
    <section className="rounded-[28px] border border-[#E7E3DC] bg-white p-6 md:p-7">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{t.eyebrow}</p>
      <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight md:text-3xl">
        {t.title} <em className="font-editorial">{t.accent}</em>
      </h2>
      <p className="mt-3 text-sm leading-7 text-[#5C5852]">{t.lead}</p>
      <p className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#6B6B6B]">
        {t.sla} · {slaHours} {hours}
      </p>
      <div className="mt-6 flex flex-col gap-3">
        <MagneticLink
          href={`/vendre-express?agency=${encodeURIComponent(agencySlug)}`}
          fullWidth
          className="bg-[#111111] text-white hover:bg-black"
        >
          {t.mandate}
        </MagneticLink>
        <a
          href={agencyWhatsAppHref(locale, agencyName)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#E7E3DC] bg-[#FAF9F6] px-6 py-3 text-sm font-semibold text-[#111111]"
        >
          <MessageCircle size={16} />
          {t.whatsapp}
        </a>
      </div>
    </section>
  );
}
