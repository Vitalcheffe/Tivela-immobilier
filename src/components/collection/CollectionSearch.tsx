'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { buildSuggestions, type CollectionFilters, type HubId, type IntentTab, type SearchHit } from './catalog';
import type { CollectionCopy, CollectionLocale } from './copy';
import type { Property } from '@/lib/types';

const INTENTS: IntentTab[] = ['buy', 'offplan', 'yield'];

export function CollectionSearch({
  locale,
  copy,
  filters,
  properties,
  onIntent,
  onQuery,
  onPick
}: {
  locale: CollectionLocale;
  copy: CollectionCopy;
  filters: CollectionFilters;
  properties: Property[];
  onIntent: (intent: IntentTab) => void;
  onQuery: (q: string) => void;
  onPick: (hit: SearchHit) => void;
}) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const hits = useMemo(
    () => buildSuggestions(filters.q, locale, properties, filters.hub as HubId),
    [filters.q, filters.hub, locale, properties]
  );

  useEffect(() => {
    function onDoc(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  useEffect(() => {
    setActive(0);
  }, [filters.q, filters.hub]);

  const intentLabel: Record<IntentTab, string> = {
    buy: copy.intentBuy,
    offplan: copy.intentOffplan,
    yield: copy.intentYield
  };

  function choose(hit: SearchHit) {
    onPick(hit);
    setOpen(false);
  }

  return (
    <div ref={rootRef} className="relative">
      <div className="mb-3 flex flex-wrap gap-2" role="tablist" aria-label={copy.searchAria}>
        {INTENTS.map((intent) => {
          const selected = filters.intent === intent;
          return (
            <button
              key={intent}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => onIntent(intent)}
              className={`rounded-full border px-4 py-2 text-[13px] font-semibold tracking-tight transition ${
                selected
                  ? 'border-[#111111] bg-[#111111] text-white'
                  : 'border-[#E7E3DC] bg-white text-[#111111] hover:border-[#111111]'
              }`}
            >
              {intentLabel[intent]}
            </button>
          );
        })}
      </div>

      <label className="relative block">
        <span className="sr-only">{copy.searchAria}</span>
        <Search className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C5852]" />
        <input
          value={filters.q}
          onChange={(event) => {
            onQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(event) => {
            if (!open && (event.key === 'ArrowDown' || event.key === 'Enter')) setOpen(true);
            if (event.key === 'ArrowDown') {
              event.preventDefault();
              setActive((n) => Math.min(hits.length - 1, n + 1));
            }
            if (event.key === 'ArrowUp') {
              event.preventDefault();
              setActive((n) => Math.max(0, n - 1));
            }
            if (event.key === 'Enter' && hits[active]) {
              event.preventDefault();
              choose(hits[active]);
            }
            if (event.key === 'Escape') setOpen(false);
          }}
          placeholder={copy.searchPlaceholder}
          autoComplete="off"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          className="min-h-11 w-full rounded-full border border-[#E7E3DC] bg-white py-4 pe-4 ps-11 text-base text-[#111111] outline-none placeholder:text-[#6B6B6B] focus:border-[#111111]"
          inputMode="search"
          enterKeyHint="search"
        />
      </label>

      {open ? (
        <div
          id={listId}
          role="listbox"
          className="absolute inset-x-0 top-[calc(100%+8px)] z-30 max-h-[420px] overflow-auto rounded-[24px] border border-[#E7E3DC] bg-white p-2 shadow-[0_24px_60px_-32px_rgba(17,17,17,0.28)]"
        >
          <p className="px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.suggestions}</p>
          {hits.length === 0 ? (
            <p className="px-3 py-4 text-sm text-[#5C5852]">{copy.noSuggestions}</p>
          ) : (
            (['city', 'hood', 'listing'] as const).map((kind) => {
              const group = hits.filter((hit) => hit.kind === kind);
              if (!group.length) return null;
              const heading = kind === 'city' ? copy.groupCities : kind === 'hood' ? copy.groupHoods : copy.groupListings;
              return (
                <div key={kind} className="mb-1">
                  <p className="px-3 py-1 text-[11px] uppercase tracking-[0.14em] text-[#6B6B6B]">{heading}</p>
                  {group.map((hit) => {
                    const index = hits.indexOf(hit);
                    return (
                      <button
                        key={hit.id}
                        type="button"
                        role="option"
                        aria-selected={index === active}
                        onMouseEnter={() => setActive(index)}
                        onClick={() => choose(hit)}
                        className={`flex w-full items-baseline justify-between gap-3 rounded-2xl px-3 py-2.5 text-start ${
                          index === active ? 'bg-[#FAF9F6]' : 'hover:bg-[#FAF9F6]'
                        }`}
                      >
                        <span className="text-sm font-medium text-[#111111]">{hit.label}</span>
                        <span className="text-xs text-[#5C5852]">{hit.hint}</span>
                      </button>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>
      ) : null}
    </div>
  );
}
