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
  const [tucked, setTucked] = useState(false);
  const hidden = pathname.startsWith('/admin');
  const dedicated = /\/(conseiller|advisor)\/?$/.test(pathname);
  const pill = locale === 'en' || locale === 'ar' ? PILL[locale] : PILL.fr;
  const workspace = pathname.includes('/workspace');
  const title = workspace ? (locale === 'ar' ? 'المساعد' : locale === 'en' ? 'Copilot' : 'Copilote') : pill;

  // Comme le header : le lanceur s'écarte pendant le défilement vers le bas et revient dès
  // qu'on s'arrête ou qu'on remonte — il ne reste jamais posé sur un texte en lecture.
  useEffect(() => {
    let last = window.scrollY;
    let showTimer = 0;
    const onScroll = () => {
      const y = window.scrollY;
      if (y > last + 6 && y > 120) {
        setTucked(true);
        window.clearTimeout(showTimer);
        showTimer = window.setTimeout(() => setTucked(false), 900);
      } else if (y < last - 6 || y <= 120) {
        window.clearTimeout(showTimer);
        setTucked(false);
      }
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(showTimer);
    };
  }, []);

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

  // Un seul ancrage pour la suggestion contextuelle et le lanceur : ils s'empilent au lieu
  // de se chevaucher, et les règles de position par page (.concierge-fab) s'appliquent au bloc.
  return (
    <>
      {advisor ? (
        <TivelaAdvisor initialOpen />
      ) : (
        <div className={`concierge-fab fixed z-[72] end-3 flex flex-col items-end gap-2 md:end-5 ${tucked ? 'is-tucked' : ''}`}>
          <AdvisorNudge />
          <button
            type="button"
            data-concierge-open
            onClick={() => setAdvisor(true)}
            aria-label={title}
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-[#E5E1D8] bg-[#111111] px-3 py-2.5 text-[12px] font-semibold tracking-[0.08em] text-[#FAF9F6] shadow-[0_18px_40px_-24px_rgba(17,17,17,0.45)] md:px-4"
          >
            <AdvisorMark size={20} tone="ivory" />
            <span className="hidden md:inline">{title}</span>
          </button>
        </div>
      )}
      {pixel ? <MetaPixel /> : null}
    </>
  );
}
