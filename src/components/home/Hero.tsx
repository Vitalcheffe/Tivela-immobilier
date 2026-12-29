'use client';

import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, MapPin } from 'lucide-react';
import { CITIES, CATEGORY_LABELS } from '@/lib/constants';
import type { PropertyCategory } from '@/lib/types';

const HERO_MEDIA = {
  ma: ['/media/library/morocco-03.jpg', '/media/library/villa-06.jpg', '/media/library/riad-03.jpg'],
  ae: ['/media/library/dubai-01.jpg', '/media/library/penthouse-06.jpg', '/media/library/marina-02.jpg']
};

const MA_CITIES = CITIES.filter((c) => c.country === 'MA');
const AE_CITIES = CITIES.filter((c) => c.country === 'AE');

export function Hero() {
  const t = useTranslations('hero');
  const locale = useLocale();
  const [market, setMarket] = useState<'ma' | 'ae'>('ma');
  const [city, setCity] = useState('');
  const [category, setCategory] = useState('');
  const [imgIdx, setImgIdx] = useState(0);

  const media = HERO_MEDIA[market];
  const image = media[imgIdx % media.length];
  const cities = market === 'ma' ? MA_CITIES : AE_CITIES;

  const query = new URLSearchParams();
  if (city) query.set('city', city);
  if (category) query.set('category', category);
  const href = `/collection${query.toString() ? `?${query.toString()}` : ''}`;

  return (
    <section className="relative -mt-16 md:-mt-[74px] min-h-[100svh] flex flex-col justify-end overflow-hidden grain">
      {/* Fond photo plein écran */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${market}-${imgIdx}`}
          className="absolute inset-0"
          initial={{ opacity: 0, scale: 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <Image
            src={image}
            alt={market === 'ma' ? 'Architecture contemporaine au Maroc' : 'Skyline de Dubaï au crépuscule'}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-obsidian/55 via-obsidian/25 to-obsidian" />
        </motion.div>
      </AnimatePresence>

      <div className="relative z-10 max-w-editorial mx-auto px-5 md:px-8 w-full pb-10 md:pb-16 pt-32">
        {/* Switch Maroc / Dubaï */}
        <div className="flex items-center gap-5 mb-7 md:mb-9">
          <p className="eyebrow text-brass">{t('eyebrow')}</p>
          <span className="hidden sm:block h-px flex-1 max-w-24 bg-limestone/25" />
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
          <div className="max-w-2xl">
            <AnimatePresence mode="wait">
              <motion.h1
                key={market}
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="font-display text-[clamp(2.9rem,7.5vw,5.6rem)] leading-[1.02] font-medium text-alabaster"
              >
                {market === 'ma' ? t('title_ma') : t('title_ae')}{' '}
                <span className="italic text-brass-soft">{t('title_common')}</span>
              </motion.h1>
            </AnimatePresence>
            <AnimatePresence mode="wait">
              <motion.p
                key={`${market}-sub`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6, delay: 0.15 }}
                className="mt-5 text-[15px] md:text-base text-alabaster/75 leading-relaxed max-w-xl"
              >
                {market === 'ma' ? t('subtitle_ma') : t('subtitle_ae')}
              </motion.p>
            </AnimatePresence>
          </div>

          {/* Miniatures du market actif */}
          <div className="flex gap-2.5">
            {media.map((m, i) => (
              <button
                key={m}
                onClick={() => setImgIdx(i)}
                aria-label={`Visuel ${i + 1}`}
                className={`h-14 w-20 md:h-16 md:w-24 rounded-[2px] overflow-hidden border transition-all duration-500 ${
                  i === imgIdx % media.length ? 'border-brass/70 opacity-100' : 'border-limestone/20 opacity-55 hover:opacity-90'
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={m} alt="" className="h-full w-full object-cover" loading="lazy" />
              </button>
            ))}
          </div>
        </div>

        {/* Barre de recherche intelligente */}
        <div className="mt-9 md:mt-12 rounded-[4px] bg-obsidian/72 backdrop-blur-xl border border-limestone/15 p-4 md:p-5 shadow-lift">
          <div className="flex flex-col md:flex-row md:items-stretch gap-3 md:gap-2">
            <div className="flex gap-2 md:gap-2 shrink-0">
              {(['ma', 'ae'] as const).map((mk) => (
                <button
                  key={mk}
                  onClick={() => {
                    setMarket(mk);
                    setCity('');
                    setImgIdx(0);
                  }}
                  className={`px-4 md:px-5 rounded-[2px] text-[12px] uppercase tracking-[0.16em] font-medium transition-all duration-500 border ${
                    market === mk
                      ? 'bg-brass text-obsidian border-brass'
                      : 'text-alabaster/75 border-limestone/20 hover:border-brass/50'
                  }`}
                >
                  {mk === 'ma' ? t('tab_ma') : t('tab_ae')}
                </button>
              ))}
            </div>

            <label className="flex-1">
              <span className="sr-only">{t('search_city')}</span>
              <div className="relative">
                <MapPin size={14} className="absolute inset-y-0 start-3.5 my-auto text-brass pointer-events-none" />
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="input-dark !bg-obsidian/40 !border-limestone/10 ps-10"
                >
                  <option value="">{t('search_city')} — {t('search_any')}</option>
                  {cities.map((c) => (
                    <option key={c.slug} value={c.slug} className="bg-charcoal">
                      {locale === 'ar' ? c.ar : locale === 'en' ? c.en : c.fr}
                    </option>
                  ))}
                </select>
              </div>
            </label>

            <label className="flex-1">
              <span className="sr-only">{t('search_category')}</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="input-dark !bg-obsidian/40 !border-limestone/10"
              >
                <option value="">{t('search_category')} — {t('search_any')}</option>
                {(Object.keys(CATEGORY_LABELS) as PropertyCategory[]).map((c) => (
                  <option key={c} value={c} className="bg-charcoal">
                    {CATEGORY_LABELS[c][locale === 'ar' ? 'ar' : locale === 'en' ? 'en' : 'fr']}
                  </option>
                ))}
              </select>
            </label>

            <Link
              href={href}
              className="btn-primary justify-between group"
            >
              {t('search_cta')}
              <ArrowRight size={15} className="transition-transform duration-500 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
            </Link>
          </div>
        </div>

        {/* Stats discrètes */}
        <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-2 text-[11px] uppercase tracking-[0.2em] text-alabaster/55">
          <span><strong className="text-brass font-semibold">13</strong> {t('stat_programs')}</span>
          <span className="hidden sm:inline text-limestone/25">·</span>
          <span><strong className="text-brass font-semibold">4</strong> {t('stat_cities')}</span>
          <span className="hidden sm:inline text-limestone/25">·</span>
          <span><strong className="text-brass font-semibold">13</strong> {t('stat_hoods')}</span>
          <span className="hidden sm:inline text-limestone/25">·</span>
          <span className="text-alabaster/70">{t('stat_concierge')}</span>
        </div>
      </div>

      {/* Scroll cue éditorial */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 hidden md:flex flex-col items-center gap-2 pointer-events-none">
        <span className="w-px h-10 bg-gradient-to-b from-transparent via-brass/60 to-transparent" />
      </div>
    </section>
  );
}
