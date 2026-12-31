'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { MessageCircle, Phone } from 'lucide-react';
import { Price } from '@/components/ui/Price';
import { SITE } from '@/lib/constants';
import type { Property } from '@/lib/types';

export function PropertyStickyBar({ property, title }: { property: Property; title: string }) {
  const t = useTranslations('property');
  const tCommon = useTranslations('common');

  useEffect(() => {
    document.body.classList.add('has-sticky-bar');
    return () => document.body.classList.remove('has-sticky-bar');
  }, []);

  const waHref = SITE.whatsappPhone
    ? `https://wa.me/${SITE.whatsappPhone}?text=${encodeURIComponent(`${t('whatsapp_prefill')} « ${title} »`)}`
    : null;
  const telHref = SITE.contactPhone ? `tel:${SITE.contactPhone}` : null;

  return (
    <div
      className="fixed inset-x-0 z-[60] border-t border-line bg-white md:hidden"
      style={{ bottom: 'calc(5.35rem + env(safe-area-inset-bottom))' }}
    >
      <div className="flex items-center gap-2 px-3 py-2 pe-16">
        <div className="min-w-0 flex-1">
          <span className="block text-[10px] uppercase tracking-wide text-muted">{tCommon('from')}</span>
          <Price amount={property.base_price} from={property.currency} className="text-sm font-bold" />
        </div>
        {telHref ? (
          <a href={telHref} className="grid min-h-11 min-w-11 place-items-center rounded-full border border-[#E7E3DC]" aria-label={tCommon('from')}>
            <Phone size={18} />
          </a>
        ) : null}
        {waHref ? (
          <a href={waHref} target="_blank" rel="noopener noreferrer" className="btn-primary !min-h-11 !px-3 !py-2.5 text-xs">
            <MessageCircle size={15} />
            {t('whatsapp_cta')}
          </a>
        ) : (
          <a href="#contact" className="btn-primary !min-h-11 !px-3 !py-2.5 text-xs">
            <MessageCircle size={15} />
            {t('whatsapp_cta')}
          </a>
        )}
      </div>
    </div>
  );
}
