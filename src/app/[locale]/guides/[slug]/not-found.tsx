'use client';

import { useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';

const COPY = {
  fr: { title: 'Dossier introuvable', lead: 'Ce guide n’existe pas ou n’est plus publié.', cta: 'Retour aux guides' },
  en: { title: 'Guide not found', lead: 'This guide does not exist or is no longer published.', cta: 'Back to guides' },
  ar: { title: 'الدليل غير موجود', lead: 'هذا الدليل غير موجود أو لم يعد منشوراً.', cta: 'العودة إلى الأدلة' }
} as const;

export default function GuideNotFound() {
  const locale = useLocale();
  const t = COPY[locale === 'en' || locale === 'ar' ? locale : 'fr'];
  return (
    <div className="bg-[#FAF9F6] px-4 py-20 text-center text-[#111111]">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">Tivela</p>
      <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight">{t.title}</h1>
      <p className="mt-3 text-sm text-[#5C5852]">{t.lead}</p>
      <Link href="/guides" className="mt-8 inline-flex rounded-full bg-[#111111] px-5 py-3 text-sm font-semibold text-white">
        {t.cta}
      </Link>
    </div>
  );
}
