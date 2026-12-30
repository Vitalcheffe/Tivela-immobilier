'use client';

import { usePathname } from 'next/navigation';
import { MagneticLink } from '@/components/agencies/MagneticLink';
import { asAgencyLocale } from '@/components/agencies/agency-locale';

const COPY = {
  fr: {
    title: 'Profil',
    accent: 'introuvable',
    lead: 'Cette agence n’est pas dans l’annuaire vérifié.',
    back: 'Retour à l’annuaire'
  },
  en: {
    title: 'Profile',
    accent: 'not found',
    lead: 'This agency is not in the verified directory.',
    back: 'Back to the directory'
  },
  ar: {
    title: 'الملف',
    accent: 'غير موجود',
    lead: 'هذه الوكالة ليست في الدليل الموثّق.',
    back: 'العودة إلى الدليل'
  }
} as const;

export function AgencyNotFoundView() {
  const pathname = usePathname() || '/fr';
  const locale = asAgencyLocale(pathname.split('/').filter(Boolean)[0] || 'fr');
  const t = COPY[locale];

  return (
    <div className="bg-[#FAF9F6] text-[#111111]">
      <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-6 py-16 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">Tivela</p>
        <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight">
          {t.title} <em className="font-editorial">{t.accent}</em>
        </h1>
        <p className="mt-4 text-sm leading-7 text-[#5C5852]">{t.lead}</p>
        <div className="mt-8">
          <MagneticLink href="/agences" className="bg-[#111111] text-white">
            {t.back}
          </MagneticLink>
        </div>
      </div>
    </div>
  );
}
