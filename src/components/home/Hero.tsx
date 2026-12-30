'use client';

import { useMemo, useState } from 'react';
import { useLocale } from 'next-intl';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { Link, useRouter } from '@/i18n/navigation';
import { CITIES } from '@/lib/constants';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import type { Neighborhood } from '@/lib/types';

const COPY = {
  fr: {
    before: "Découvrez l'immobilier à fort",
    accent: 'rendement',
    after: '',
    subtitle: 'Villas, penthouses et off-plan entre Casablanca et Dubaï — photographiés, chiffrés, prêts à visiter.',
    explore: 'Explorer la collection',
    sell: 'Déposer un bien',
    search: 'Ville, quartier ou programme',
    occupancy: 'Occupation',
    yield: 'Rendement',
    pipeline: 'Pipeline',
    indicative: 'Lecture indicative',
    closed: 'Closé',
    projected: 'Projeté',
    desk: 'Desk Tivela',
    deskMeta: 'Maroc ↔ EAU',
    volume: 'Volume actif'
  },
  en: {
    before: 'Discover high-growth',
    accent: 'property investments',
    after: '',
    subtitle: 'Villas, penthouses and off-plan homes between Casablanca and Dubai — photographed, priced, ready to visit.',
    explore: 'Explore the collection',
    sell: 'List a property',
    search: 'City, neighborhood or program',
    occupancy: 'Occupancy',
    yield: 'Yield',
    pipeline: 'Pipeline',
    indicative: 'Indicative reading',
    closed: 'Closed',
    projected: 'Projected',
    desk: 'Tivela desk',
    deskMeta: 'Morocco ↔ UAE',
    volume: 'Active volume'
  },
  ar: {
    before: 'اكتشف عقارات عالية',
    accent: 'العائد',
    after: '',
    subtitle: 'فلل وبنتهاوس ومشاريع على الخارطة بين الدار البيضاء ودبي — مصوّرة ومسعّرة وجاهزة للزيارة.',
    explore: 'استكشف المجموعة',
    sell: 'انشر عقاراً',
    search: 'مدينة أو حي أو برنامج',
    occupancy: 'الإشغال',
    yield: 'العائد',
    pipeline: 'المسار',
    indicative: 'قراءة إرشادية',
    closed: 'مغلق',
    projected: 'متوقع',
    desk: 'مكتب Tivela',
    deskMeta: 'المغرب ↔ الإمارات',
    volume: 'الحجم النشط'
  }
};

export function Hero({ neighborhoods }: { neighborhoods: Pick<Neighborhood, 'slug' | 'city' | 'name_fr' | 'name_en' | 'name_ar'>[] }) {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const router = useRouter();
  const { fmt } = useCurrency();
  const t = COPY[locale];
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    const cities = CITIES.map((c) => ({ slug: c.slug, label: c[locale], city: c.slug, hood: '' }));
    const hoods = neighborhoods.map((n) => ({
      slug: n.slug,
      label: locale === 'ar' ? n.name_ar : locale === 'en' ? n.name_en : n.name_fr,
      city: n.city,
      hood: n.slug
    }));
    const all = [...cities, ...hoods];
    if (!q) return all.slice(0, 7);
    return all.filter((s) => s.label.toLowerCase().includes(q) || s.slug.includes(q)).slice(0, 7);
  }, [query, neighborhoods, locale]);

  function go(city?: string, hood?: string) {
    const params = new URLSearchParams();
    if (city) params.set('city', city);
    if (hood) params.set('hood', hood);
    if (query && !city) params.set('q', query);
    router.push(`/collection?${params.toString()}`);
  }

  return (
    <section className="relative min-h-[100svh] overflow-hidden bg-[#4d97d4]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/media/editorial/villa-pool-modern.jpg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover object-[center_42%]"
      />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(45,110,176,0.28)_0%,rgba(45,110,176,0.08)_28%,transparent_48%,transparent_72%,rgba(245,245,247,0.55)_100%)]" />
      <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-canvas via-canvas/70 to-transparent" />

      <div className="relative mx-auto flex min-h-[100svh] max-w-[1180px] flex-col items-center px-4 pb-20 pt-28 text-center md:px-8 md:pt-32">
        <h1 className={`max-w-4xl font-display text-[clamp(2.4rem,6.4vw,5.15rem)] font-semibold tracking-tight text-white drop-shadow-[0_10px_30px_rgba(12,32,64,0.35)] ${locale === 'ar' ? 'leading-[1.35]' : 'leading-[1.02]'}`}>
          {t.before}{' '}
          <em className="font-editorial text-white">{t.accent}</em>
          {t.after ? ` ${t.after}` : null}
        </h1>
        <p className="mx-auto mt-4 max-w-xl rounded-full bg-[#0b1c33]/35 px-4 py-2 text-sm font-medium leading-6 text-white shadow-[0_8px_24px_rgba(8,24,48,0.18)] backdrop-blur-md md:text-base">{t.subtitle}</p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link href="/collection" className="btn-primary !px-6">{t.explore}</Link>
          <Link href="/sell" className="rounded-full bg-white/90 px-5 py-3 text-sm font-semibold text-ink shadow-search backdrop-blur">{t.sell}</Link>
        </div>

        <form
          className="relative mt-6 w-full max-w-xl"
          onSubmit={(e) => {
            e.preventDefault();
            go();
          }}
        >
          <Search size={16} className="absolute start-4 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            placeholder={t.search}
            className="input !rounded-full !border-white/70 !bg-white/80 !ps-11 !py-3.5 shadow-search backdrop-blur"
          />
          {open && suggestions.length > 0 ? (
            <ul className="absolute z-20 mt-2 max-h-72 w-full overflow-auto rounded-[24px] bg-white p-2 text-start shadow-lift">
              {suggestions.map((s) => (
                <li key={`${s.city}-${s.slug}`}>
                  <button
                    type="button"
                    className="w-full rounded-2xl px-4 py-2.5 text-start text-sm hover:bg-canvas"
                    onClick={() => {
                      setQuery(s.label);
                      setOpen(false);
                      go(s.city, s.hood || undefined);
                    }}
                  >
                    {s.label}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </form>
      </div>

      <motion.aside
        className="glass absolute start-4 top-[42%] hidden w-[248px] rounded-[28px] p-4 text-start lg:block xl:start-10"
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{t.occupancy}</p>
        <div className="mt-3 flex items-center gap-3">
          <svg viewBox="0 0 72 72" className="h-[72px] w-[72px] shrink-0">
            <circle cx="36" cy="36" r="26" fill="none" stroke="#F3E8FF" strokeWidth="8" />
            <circle cx="36" cy="36" r="26" fill="none" stroke="#F9A8D4" strokeWidth="8" strokeDasharray="120 163" strokeLinecap="round" transform="rotate(-90 36 36)" />
            <circle cx="36" cy="36" r="26" fill="none" stroke="#7DD3FC" strokeWidth="8" strokeDasharray="42 163" strokeDashoffset="-120" strokeLinecap="round" transform="rotate(-90 36 36)" />
            <text x="36" y="40" textAnchor="middle" fontSize="14" fontWeight="700" fill="#121216">74%</text>
          </svg>
          <ul className="min-w-0 space-y-1.5 text-[11px] leading-4 text-ink/70">
            <li className="flex items-center gap-1.5"><span className="h-2 w-2 shrink-0 rounded-full bg-pink-300" />62% {t.occupancy}</li>
            <li className="flex items-center gap-1.5"><span className="h-2 w-2 shrink-0 rounded-full bg-sky-300" />23% {t.yield}</li>
            <li className="flex items-center gap-1.5"><span className="h-2 w-2 shrink-0 rounded-full bg-violet-200" />15% {t.pipeline}</li>
          </ul>
        </div>
        <p className="mt-2 text-[10px] text-muted">{t.indicative}</p>
      </motion.aside>

      <motion.aside
        className="glass absolute end-4 top-[38%] hidden w-[236px] rounded-[28px] p-4 text-start lg:block xl:end-10"
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 7.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-full bg-ink text-xs font-semibold text-white">TV</div>
          <div>
            <p className="text-sm font-semibold">{t.desk}</p>
            <p className="text-[11px] text-muted">{t.deskMeta}</p>
          </div>
        </div>
        <p className="mt-3 text-[11px] text-muted">{t.volume}</p>
        <p className="text-lg font-semibold tabular-nums">{fmt(2450000, 'AED', { compact: false })}</p>
        <div className="mt-3 flex h-10 items-end gap-1">
          {[40, 62, 48, 80, 55, 70, 44].map((h, i) => (
            <span key={i} className="flex-1 rounded-full bg-cobalt" style={{ height: `${h}%`, opacity: 0.45 + h / 180 }} />
          ))}
        </div>
        <div className="mt-3 flex justify-between text-[11px] text-muted">
          <span>{t.closed}</span>
          <span>{t.projected}</span>
        </div>
      </motion.aside>
    </section>
  );
}
