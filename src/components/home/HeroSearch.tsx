'use client';

import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useRouter } from '@/i18n/navigation';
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

export function HeroSearch({
  locale,
  zones,
  placeholder,
  compact = false
}: {
  locale: 'fr' | 'en' | 'ar';
  zones: HeroZone[];
  placeholder: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [armed, setArmed] = useState(false);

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
    if (!armed) return [];
    const q = query.trim().toLowerCase();
    return zones
      .filter((zone) => {
        if (!q) return true;
        if (parsed.zoneSlug) return zone.slug === parsed.zoneSlug || zone.city === parsed.city;
        if (parsed.city) return zone.city === parsed.city;
        return zone.name.toLowerCase().includes(q) || zone.slug.includes(q) || zone.city.includes(q);
      })
      .slice(0, 6);
  }, [armed, query, zones, parsed]);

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
    <form
      className={`relative mx-auto w-full max-w-xl ${compact ? 'mt-0' : 'mt-8'}`}
      onSubmit={(event) => {
        event.preventDefault();
        void go();
      }}
    >
      <Search size={16} className="absolute start-4 top-1/2 -translate-y-1/2 text-muted" />
      <input
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setArmed(true);
          setOpen(true);
        }}
        onFocus={() => {
          setArmed(true);
          setOpen(true);
        }}
        placeholder={placeholder}
        className={`input !rounded-full !border-white/70 !bg-white/92 !ps-11 ${compact ? '!py-2.5' : '!py-3.5'}`}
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
  );
}
