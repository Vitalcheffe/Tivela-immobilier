'use client';

import { useMemo, useState } from 'react';
import { useLocale } from 'next-intl';
import { Search } from 'lucide-react';
import { Link, useRouter } from '@/i18n/navigation';
import type { Neighborhood } from '@/lib/types';
import { parseSearchQuery, searchToParams } from '@/lib/search/parse-query';
import { formatNumber } from '@/lib/currency';

export type HeroZone = {
  slug: string;
  city: string;
  name: string;
  currency: string;
  medianPricePerSqm: number;
  grossYieldPct: number;
};

const COPY = {
  fr: {
    eyebrow: 'Maroc ↔ Émirats Arabes Unis',
    before: 'Lire le marché,',
    accent: 'puis choisir l’adresse.',
    subtitle:
      'Programmes off-plan, biens publiés et médianes de zone. Le catalogue s’ouvre au rythme des mandats réels — aucun volume inventé.',
    programmes: 'Voir les programmes',
    market: 'Intelligence marché',
    search: 'Ville, quartier ou programme',
    videoNote: 'Média placeholder — remplacer par un plan drone'
  },
  en: {
    eyebrow: 'Morocco ↔ United Arab Emirates',
    before: 'Read the market,',
    accent: 'then choose the address.',
    subtitle:
      'Off-plan programmes, published homes and zone medians. The catalogue opens as real mandates arrive — no invented volume.',
    programmes: 'View programmes',
    market: 'Market intelligence',
    search: 'City, neighbourhood or programme',
    videoNote: 'Placeholder media — replace with drone footage'
  },
  ar: {
    eyebrow: 'المغرب ↔ الإمارات العربية المتحدة',
    before: 'اقرأ السوق،',
    accent: 'ثم اختر العنوان.',
    subtitle:
      'مشاريع على الخارطة وعقارات منشورة ووسطاء المناطق. يُفتح الكتالوج مع التفويضات الحقيقية — بلا أحجام مختلقة.',
    programmes: 'عرض المشاريع',
    market: 'ذكاء السوق',
    search: 'مدينة أو حي أو مشروع',
    videoNote: 'وسائط مؤقتة — تُستبدل بلقطات درون'
  }
};

export function Hero({
  neighborhoods: _neighborhoods,
  zones = [],
  listingCount = 0,
  programmeCount = 0
}: {
  neighborhoods: Neighborhood[];
  zones?: HeroZone[];
  listingCount?: number;
  programmeCount?: number;
}) {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const router = useRouter();
  const t = COPY[locale];
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);

  const zoneRefs = useMemo(
    () =>
      zones.map((zone) => ({
        slug: zone.slug,
        city: zone.city,
        country: zone.currency === 'AED' ? ('AE' as const) : ('MA' as const),
        names: [zone.name, zone.slug]
      })),
    [zones]
  );
  const parsed = useMemo(() => parseSearchQuery(query, zoneRefs), [query, zoneRefs]);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return zones
      .filter((zone) => {
        if (!q) return true;
        if (parsed.zoneSlug) return zone.slug === parsed.zoneSlug || zone.city === parsed.city;
        if (parsed.city) return zone.city === parsed.city;
        return zone.name.toLowerCase().includes(q) || zone.slug.includes(q) || zone.city.includes(q);
      })
      .slice(0, 6);
  }, [query, zones, parsed]);

  async function go() {
    if (!query.trim()) {
      router.push('/collection');
      return;
    }
    try {
      const response = await fetch('/api/search/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ q: query })
      });
      if (response.ok) {
        const body = (await response.json()) as { query?: string; offPlan?: boolean };
        router.push(`${body.offPlan ? '/programmes' : '/collection'}${body.query ? `?${body.query}` : ''}`);
        return;
      }
    } catch {
      /* rule fallback below */
    }
    router.push(`/collection?${searchToParams(parsed).toString()}`);
  }

  return (
    <section className="relative min-h-[100svh] overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(17,17,17,0.28)_0%,rgba(17,17,17,0.18)_40%,rgba(17,17,17,0.55)_100%)]" />

      <div className="relative mx-auto flex min-h-[100svh] max-w-[1180px] flex-col justify-end px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-28 md:px-8 md:pb-20 md:pt-32">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/80">{t.eyebrow}</p>
        <h1 className={`mt-4 max-w-4xl font-display text-[clamp(2rem,8vw,5.2rem)] font-semibold tracking-tight text-white ${locale === 'ar' ? 'leading-[1.35]' : 'leading-[1.02]'}`}>
          {t.before}{' '}
          <em className="font-editorial text-white">{t.accent}</em>
        </h1>
        <p className="mt-5 max-w-xl text-sm leading-7 text-white/85 md:text-base">{t.subtitle}</p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link href="/programmes" className="btn-primary !bg-white !text-ink hover:!bg-[#FAF9F6]">
            {t.programmes}
          </Link>
          <Link href="/marche" className="rounded-full border border-white/50 px-5 py-3 text-sm font-semibold text-white">
            {t.market}
          </Link>
        </div>

        <form
          className="relative mt-8 w-full max-w-xl"
          onSubmit={(event) => {
            event.preventDefault();
            go();
          }}
        >
          <Search size={16} className="absolute start-4 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            placeholder={t.search}
            className="input !rounded-full !border-white/70 !bg-white/92 !ps-11 !py-3.5"
            autoComplete="off"
            enterKeyHint="search"
            inputMode="search"
          />
          {open && suggestions.length > 0 ? (
            <ul className="absolute z-20 mt-2 max-h-80 w-full overflow-auto rounded-[24px] border border-[#E7E3DC] bg-white p-2 text-start">
              {suggestions.map((zone) => (
                <li key={`${zone.city}-${zone.slug}`}>
                  <button
                    type="button"
                    className="w-full rounded-2xl px-4 py-2.5 text-start text-sm hover:bg-[#FAF9F6]"
                    onClick={() => {
                      setOpen(false);
                      router.push(`/marche/${zone.city}/${zone.slug}`);
                    }}
                  >
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="font-semibold">{zone.name}</span>
                      <span className="text-xs text-muted">{zone.city}</span>
                    </span>
                    <span className="mt-1 text-xs text-muted">
                      {formatNumber(Math.round(zone.medianPricePerSqm), locale)} {zone.currency}/m²
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </form>

        <p className="mt-6 text-xs text-white/70">
          {listingCount > 0 || programmeCount > 0
            ? locale === 'en'
              ? `${programmeCount} programme${programmeCount === 1 ? '' : 's'} · ${listingCount} published home${listingCount === 1 ? '' : 's'}`
              : locale === 'ar'
                ? `${programmeCount} مشروع · ${listingCount} عقار منشور`
                : `${programmeCount} programme${programmeCount === 1 ? '' : 's'} · ${listingCount} bien${listingCount === 1 ? '' : 's'} publié${listingCount === 1 ? '' : 's'}`
            : locale === 'en'
              ? 'No public listing is published yet. Market guides remain available.'
              : locale === 'ar'
                ? 'لا يوجد إعلان منشور بعد. أدلة السوق متاحة.'
                : 'Aucun bien public n’est encore publié. Les guides marché restent disponibles.'}
        </p>
      </div>
    </section>
  );
}
