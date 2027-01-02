'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useLocale } from 'next-intl';
import { usePathname } from 'next/navigation';
import { AdvisorMark } from '@/components/advisor/AdvisorMark';

const TivelaAdvisor = dynamic(() => import('@/components/advisor/TivelaAdvisor').then((mod) => mod.TivelaAdvisor), {
  ssr: false
});
const AdvisorNudge = dynamic(() => import('@/components/advisor/AdvisorNudge').then((mod) => mod.AdvisorNudge), {
  ssr: false
});
const MetaPixel = dynamic(() => import('@/components/analytics/MetaPixel').then((mod) => mod.MetaPixel), {
  ssr: false
});

const PILL = {
  fr: 'Conseiller Tivela',
  en: 'Tivela Advisor',
  ar: 'مستشار Tivela'
} as const;

export function DeferredChrome() {
  const locale = useLocale();
  const pathname = usePathname();
  const [advisor, setAdvisor] = useState(false);
  const [pixel, setPixel] = useState(false);
  const hidden = pathname.startsWith('/admin');
  const dedicated = /\/(conseiller|advisor)\/?$/.test(pathname);
  const pill = locale === 'en' || locale === 'ar' ? PILL[locale] : PILL.fr;
  const workspace = pathname.includes('/workspace');
  const title = workspace ? (locale === 'ar' ? 'المساعد' : locale === 'en' ? 'Copilot' : 'Copilote') : pill;

  useEffect(() => {
    const open = () => setAdvisor(true);
    window.addEventListener('tivela:open-concierge', open);
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(() => setPixel(true), { timeout: 4000 })
      : window.setTimeout(() => setPixel(true), 2500);
    return () => {
      window.removeEventListener('tivela:open-concierge', open);
      if (window.cancelIdleCallback && typeof idle === 'number') window.cancelIdleCallback(idle);
      else window.clearTimeout(idle as number);
    };
  }, []);

  if (hidden || dedicated) return pixel ? <MetaPixel /> : null;

  return (
    <>
      {!advisor ? <AdvisorNudge /> : null}
      {advisor ? (
        <TivelaAdvisor initialOpen />
      ) : (
        <button
          type="button"
          data-concierge-open
          onClick={() => setAdvisor(true)}
          aria-label={title}
          className="concierge-fab fixed z-[72] end-3 inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-[#E5E1D8] bg-[#111111] px-3 py-2.5 text-[12px] font-semibold tracking-[0.08em] text-[#FAF9F6] shadow-[0_18px_40px_-24px_rgba(17,17,17,0.45)] md:end-5 md:px-4"
        >
          <AdvisorMark size={20} tone="ivory" />
          <span className="hidden md:inline">{title}</span>
        </button>
      )}
      {pixel ? <MetaPixel /> : null}
    </>
  );
}
