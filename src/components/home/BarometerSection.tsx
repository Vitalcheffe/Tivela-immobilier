'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/providers/Reveal';
import { ArrowUpRight } from 'lucide-react';
import type { MarketSnapshot } from '@/lib/types';

export function BarometerSection({ snapshots }: { snapshots: MarketSnapshot[] }) {
  const t = useTranslations('home');
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const tMarket = useTranslations('market');

  const dubai = snapshots.filter((s) => s.country === 'AE');
  const maroc = snapshots.filter((s) => s.country === 'MA');

  const label = (s: MarketSnapshot) => (locale === 'ar' ? s.indicator_ar : locale === 'en' ? s.indicator_en : s.indicator_fr);

  const Card = ({ s }: { s: MarketSnapshot }) => (
    <div className="rounded-[3px] border border-limestone/12 bg-charcoal p-5 md:p-6 hover:border-brass/30 transition-colors duration-500">
      <p className="text-[12px] text-alabaster/75 leading-snug min-h-[2.4em]">{label(s)}</p>
      <p className="mt-3 text-xl font-semibold text-alabaster tabular-nums">
        {s.value >= 10000 ? new Intl.NumberFormat('en').format(s.value) : s.value}
        <span className="text-[12px] font-normal text-brass ms-1.5">{s.unit}</span>
      </p>
      <p className="mt-2 text-[10px] uppercase tracking-[0.14em] text-slate/80">{s.source} · {s.period}</p>
    </div>
  );

  return (
    <section className="bg-obsidian py-20 md:py-28">
      <div className="max-w-editorial mx-auto px-5 md:px-8">
        <SectionHeading eyebrow={t('barometerEyebrow')} title={t('barometerTitle')} subtitle={t('barometerSubtitle')} />

        <div className="mt-12 md:mt-16 grid gap-10 lg:grid-cols-2">
          <div>
            <div className="flex items-center gap-3 mb-5">
              <span className="text-[11px] uppercase tracking-luxe text-brass">Dubaï</span>
              <span className="h-px flex-1 bg-limestone/12" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {dubai.map((s, i) => (
                <Reveal key={s.id} delay={i * 0.05}>
                  <Card s={s} />
                </Reveal>
              ))}
            </div>
          </div>
          <div>
            <div className="flex items-center gap-3 mb-5">
              <span className="text-[11px] uppercase tracking-luxe text-brass">Maroc</span>
              <span className="h-px flex-1 bg-limestone/12" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {maroc.map((s, i) => (
                <Reveal key={s.id} delay={i * 0.05}>
                  <Card s={s} />
                </Reveal>
              ))}
            </div>
          </div>
        </div>

        <Reveal className="mt-8">
          <p className="text-[11px] text-slate/70">{t('barometer_note')}</p>
          <Link href="/marche" className="mt-5 inline-flex items-center gap-2 text-[13px] text-brass link-quiet">
            {tMarket('explore_hoods')} <ArrowUpRight size={14} className="rtl:-scale-x-100" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
