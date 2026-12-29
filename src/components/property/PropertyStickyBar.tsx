'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { MessageCircle, ChevronRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { Price } from '@/components/ui/Price';
import type { Property } from '@/lib/types';

/** Barre d'action fixe mobile — prix + WhatsApp concierge, apparaît après le hero. */
export function PropertyStickyBar({ property }: { property: Property }) {
  const t = useTranslations('property');
  const tCommon = useTranslations('common');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const show = window.scrollY > 420;
      setVisible(show);
      document.body.classList.toggle('has-sticky-bar', show);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.body.classList.remove('has-sticky-bar');
    };
  }, []);

  // Le bouton concierge flottant est remonté pour ne pas chevaucher la barre.
  return (
    <div
      className={`lg:hidden fixed bottom-0 inset-x-0 z-[60] transition-transform duration-500 ${
        visible ? 'translate-y-0' : 'translate-y-full'
      }`}
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="bg-charcoal/95 backdrop-blur-md border-t border-brass/25 shadow-lift">
        <div className="flex items-center gap-3 px-4 py-3">
          <Link
            href={`/collection/${property.slug}`}
            className="flex-1 flex items-center justify-between gap-2 text-start"
          >
            <span>
              <span className="block text-[9px] uppercase tracking-[0.2em] text-slate">
                {tCommon('from')}
              </span>
              <Price amount={property.base_price} from={property.currency} className="text-[15px] font-semibold text-alabaster" />
            </span>
            <span className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-brass">
              {tCommon('discover')}
              <ChevronRight size={13} className="rtl:rotate-180" />
            </span>
          </Link>
          <a
            href="#concierge"
            onClick={(e) => {
              e.preventDefault();
              window.dispatchEvent(new CustomEvent('tivela:open-concierge'));
            }}
            className="shrink-0 inline-flex items-center gap-2 rounded-[3px] bg-brass text-obsidian px-4 py-2.5 text-[11.5px] font-semibold uppercase tracking-[0.14em] hover:bg-brass-deep transition-colors"
          >
            <MessageCircle size={15} />
            {t('whatsapp_cta')}
          </a>
        </div>
      </div>
    </div>
  );
}
