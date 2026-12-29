'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { MessageCircle } from 'lucide-react';
import { Price } from '@/components/ui/Price';
import type { Property } from '@/lib/types';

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

  return (
    <div className={`lg:hidden fixed bottom-0 inset-x-0 z-[60] transition-transform ${visible ? 'translate-y-0' : 'translate-y-full'}`} style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="bg-white border-t border-line shadow-lift">
        <div className="flex items-center gap-3 px-4 py-3">
          <div className="flex-1">
            <span className="block text-[10px] uppercase tracking-wide text-muted">{tCommon('from')}</span>
            <Price amount={property.base_price} from={property.currency} className="text-sm font-bold" />
          </div>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('tivela:open-concierge'))}
            className="btn-primary !py-2.5"
          >
            <MessageCircle size={15} />
            {t('whatsapp_cta')}
          </button>
        </div>
      </div>
    </div>
  );
}
