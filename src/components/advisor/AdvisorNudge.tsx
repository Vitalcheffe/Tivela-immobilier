'use client';

import { useEffect, useState } from 'react';
import { useLocale } from 'next-intl';
import { usePathname } from 'next/navigation';
import { parseAdvisorPath } from '@/features/assistant/page-context';

const KEY = 'tivela-advisor-nudge';

const COPY = {
  fr: {
    zone: 'Cette zone a une médiane publiée. Le conseiller peut la citer avec sa source.',
    programme: 'Ce programme est ouvert. Le conseiller lit uniquement les lots publiés.',
    lot: 'Ce lot a un prix publié s’il figure au catalogue. Le conseiller peut poser l’échéancier.',
    visa: 'Le seuil Golden Visa publié est un fait ICP, pas une décision de visa.',
    diaspora: 'Le parcours diaspora est sourcé. Le conseiller peut en faire une checklist.',
    dismiss: 'Masquer',
    open: 'Ouvrir le conseiller'
  },
  en: {
    zone: 'This zone has a published median. The advisor can cite it with its source.',
    programme: 'This programme is open. The advisor only reads published lots.',
    lot: 'This lot has a published price if it is in the catalogue. The advisor can show the schedule.',
    visa: 'The published Golden Visa threshold is an ICP fact, not a visa decision.',
    diaspora: 'The diaspora journey is sourced. The advisor can turn it into a checklist.',
    dismiss: 'Dismiss',
    open: 'Open the advisor'
  },
  ar: {
    zone: 'لهذه المنطقة وسيط منشور. يمكن للمستشار ذكره مع مصدره.',
    programme: 'هذا المشروع مفتوح. المستشار يقرأ الوحدات المنشورة فقط.',
    lot: 'لهذه الوحدة ثمن منشور إن وُجدت في الكتالوج. يمكن عرض جدول الدفع.',
    visa: 'عتبة الإقامة الذهبية المنشورة واقعة من الهيئة وليست قرار تأشيرة.',
    diaspora: 'مسار الجالية موثّق. يمكن للمستشار تحويله إلى قائمة تحقق.',
    dismiss: 'إخفاء',
    open: 'فتح المستشار'
  }
} as const;

export function AdvisorNudge() {
  const locale = useLocale();
  const pathname = usePathname();
  const lang = locale === 'en' || locale === 'ar' ? locale : 'fr';
  const copy = COPY[lang];
  const page = parseAdvisorPath(pathname);
  const [visible, setVisible] = useState(false);

  const text =
    page.kind === 'zone'
      ? copy.zone
      : page.kind === 'programme'
        ? copy.programme
        : page.kind === 'lot'
          ? copy.lot
          : page.kind === 'golden-visa'
            ? copy.visa
            : page.kind === 'diaspora'
              ? copy.diaspora
              : null;

  useEffect(() => {
    if (!text) {
      setVisible(false);
      return;
    }
    try {
      setVisible(sessionStorage.getItem(KEY) !== '1');
    } catch {
      setVisible(true);
    }
  }, [text, pathname]);

  if (!visible || !text) return null;

  return (
    <div
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className="fixed z-[71] end-3 bottom-[4.75rem] max-w-[min(20rem,calc(100vw-1.5rem))] rounded-2xl border border-[#E7E3DC] bg-[#FAF9F6] p-3 shadow-[0_18px_40px_-24px_rgba(17,17,17,0.45)] md:end-5"
    >
      <p className="text-xs leading-relaxed text-[#111111]">{text}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <button
          type="button"
          className="inline-flex min-h-11 items-center rounded-full bg-[#111111] px-3 text-[12px] font-semibold text-[#FAF9F6]"
          onClick={() => window.dispatchEvent(new Event('tivela:open-concierge'))}
        >
          {copy.open}
        </button>
        <button
          type="button"
          className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] px-3 text-[12px] font-semibold"
          onClick={() => {
            try {
              sessionStorage.setItem(KEY, '1');
            } catch {
              /* ignore */
            }
            setVisible(false);
          }}
        >
          {copy.dismiss}
        </button>
      </div>
    </div>
  );
}
