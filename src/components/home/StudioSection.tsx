'use client';

import { useTranslations } from 'next-intl';
import NextLink from 'next/link';
import { Link } from '@/i18n/navigation';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/providers/Reveal';
import { Check, X, MessageSquareText, Gauge, Presentation, LineChart } from 'lucide-react';

export function StudioSection() {
  const t = useTranslations('home');
  const before = t.raw('studio_before_items') as string[];
  const after = t.raw('studio_after_items') as string[];

  return (
    <section className="bg-alabaster text-ink py-20 md:py-28 relative overflow-hidden">
      <div className="max-w-editorial mx-auto px-5 md:px-8">
        <SectionHeading eyebrow={t('studioEyebrow')} title={t('studioTitle')} subtitle={t('studioSubtitle')} light />

        <div className="mt-12 md:mt-16 grid gap-5 lg:grid-cols-2">
          {/* Avant */}
          <Reveal>
            <div className="rounded-[4px] border border-ink/12 bg-white/50 p-7 md:p-9 h-full">
              <p className="eyebrow text-slate mb-6">{t('studio_before')}</p>
              <ul className="space-y-4">
                {before.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-[14px] text-ink/60">
                    <X size={16} className="mt-0.5 shrink-0 text-ink/30" />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-8 pt-6 border-t border-ink/10 flex items-center gap-3 text-ink/40">
                <Gauge size={15} />
                <span className="text-[11px] uppercase tracking-[0.18em]">Standard marché</span>
              </div>
            </div>
          </Reveal>

          {/* Après */}
          <Reveal delay={0.12}>
            <div className="relative rounded-[4px] bg-obsidian text-alabaster p-7 md:p-9 h-full shadow-lift overflow-hidden grain">
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brass/60 to-transparent" />
              <p className="eyebrow text-brass mb-6">{t('studio_after')}</p>
              <ul className="space-y-4">
                {after.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-[14px] text-alabaster/90">
                    <span className="mt-0.5 shrink-0 w-[18px] h-[18px] rounded-full bg-brass/15 border border-brass/40 flex items-center justify-center">
                      <Check size={11} className="text-brass" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-8 pt-6 border-t border-limestone/10 flex items-center gap-2.5 text-brass">
                <LineChart size={15} />
                <span className="text-[11px] uppercase tracking-[0.18em]">Tivela Studio IA</span>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Modules */}
        <div className="mt-6 grid gap-5 sm:grid-cols-3">
          {[
            { icon: Presentation, title: '14 jours', text: 'Déploiement expérience 4K complète' },
            { icon: MessageSquareText, title: '3 langues', text: 'Concierge FR · EN · AR — 24/7' },
            { icon: Gauge, title: '0–100', text: 'Chaque lead scoré avant le 1er appel' }
          ].map((m, i) => (
            <Reveal key={m.title} delay={i * 0.08}>
              <div className="rounded-[4px] border border-ink/12 bg-white/50 p-6 flex items-center gap-4">
                <span className="flex items-center justify-center w-11 h-11 rounded-full bg-obsidian/5 border border-ink/10">
                  <m.icon size={17} className="text-brass-deep" />
                </span>
                <div>
                  <p className="text-lg font-semibold">{m.title}</p>
                  <p className="text-[12px] text-slate">{m.text}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-10 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <Link href="/studio" className="btn-ghost-light">
            {t('studio_cta')}
          </Link>
          <NextLink href="/preview/atlas-horizon?token=TIVELA-AH-2026" className="link-quiet text-[13px] text-brass-deep">
            {t('studio_demo')} →
          </NextLink>
        </Reveal>
      </div>
    </section>
  );
}
