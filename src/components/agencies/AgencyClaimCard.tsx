import type { AgencyLocale } from '@/components/agencies/agency-locale';
import { MagneticLink } from '@/components/agencies/MagneticLink';

const COPY = {
  fr: {
    eyebrow: 'Maisons partenaires',
    title: 'Vous dirigez cette agence ?',
    lead: 'Revendiquez le dossier, ouvrez le CRM multi-sièges et alignez Casablanca, Bouskoura, Marrakech, Dubaï, Abu Dhabi, Ras Al Khaimah et Sharjah sur un seul pipe.',
    claim: 'Revendiquer & activer le CRM multi-sièges',
    pricing: 'Voir les tarifs'
  },
  en: {
    eyebrow: 'Partner houses',
    title: 'Do you run this agency?',
    lead: 'Claim the dossier, open the multi-seat CRM, and align Casablanca, Bouskoura, Marrakesh, Dubai, Abu Dhabi, Ras Al Khaimah and Sharjah on one pipeline.',
    claim: 'Claim & activate the multi-seat CRM',
    pricing: 'View pricing'
  },
  ar: {
    eyebrow: 'الدور الشريكة',
    title: 'هل تدير هذه الوكالة؟',
    lead: 'طالب بالملف، وافتح نظام إدارة العملاء متعدد المقاعد، ووحّد الدار البيضاء وبوسكورة ومراكش ودبي وأبوظبي ورأس الخيمة والشارقة في مسار واحد.',
    claim: 'المطالبة وتفعيل نظام إدارة العملاء متعدد المقاعد',
    pricing: 'عرض الأسعار'
  }
} as const;

export function AgencyClaimCard({ locale }: { locale: AgencyLocale }) {
  const t = COPY[locale];
  return (
    <section className="border-t border-[#E7E3DC] bg-white">
      <div className="mx-auto flex max-w-[1180px] flex-col gap-6 px-4 py-10 md:flex-row md:items-end md:justify-between md:px-8 md:py-12">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{t.eyebrow}</p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight">{t.title}</h2>
          <p className="mt-3 text-sm leading-7 text-[#5C5852]">{t.lead}</p>
        </div>
        <div className="flex w-full flex-col gap-3 md:w-auto md:min-w-[280px]">
          <MagneticLink href="/pour-agences" fullWidth className="whitespace-nowrap bg-[#111111] text-white hover:bg-black">
            {t.claim}
          </MagneticLink>
          <MagneticLink href="/tarifs" fullWidth className="whitespace-nowrap border border-[#E7E3DC] bg-[#FAF9F6] text-[#111111]">
            {t.pricing}
          </MagneticLink>
        </div>
      </div>
    </section>
  );
}
