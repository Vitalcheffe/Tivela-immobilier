'use client';

import { useEffect, useMemo, useState } from 'react';
import { useLocale } from 'next-intl';
import { Search } from 'lucide-react';
import { useRouter } from '@/i18n/navigation';
import { CITIES } from '@/lib/constants';
import { MARKET_ZONES, zoneName, zonePath } from '@/data/zones';
import { UAE_EMIRATES } from '@/data/observed-asking';
import { parseNaturalQuery } from '@/components/search/parse-query';

const PAGES = [
  { href: '/collection', fr: 'Collection', en: 'Collection', ar: 'المجموعة' },
  { href: '/marche', fr: 'Marché', en: 'Market', ar: 'السوق' },
  { href: '/carte', fr: 'Carte', en: 'Map', ar: 'الخريطة' },
  { href: '/simulateur', fr: 'Simulateur', en: 'Simulator', ar: 'المحاكي' },
  { href: '/programmes', fr: 'Programmes', en: 'Programmes', ar: 'البرامج' },
  { href: '/agences', fr: 'Agences', en: 'Agencies', ar: 'الوكالات' },
  { href: '/sell', fr: 'Vendre', en: 'Sell', ar: 'بيع' },
  { href: '/guides', fr: 'Guides', en: 'Guides', ar: 'الأدلة' },
  { href: '/contact', fr: 'Contact', en: 'Contact', ar: 'تواصل' },
  { href: '/match', fr: 'Tivela Match', en: 'Tivela Match', ar: 'تيفيلا ماتش' }
];

const ALIASES: Record<string, string> = {
  tangier: 'tanger',
  طنجة: 'tanger',
  charjah: 'sharjah',
  الشارقة: 'sharjah',
  jvc: 'jumeirah-village-circle',
  dubai: 'dubai',
  دبي: 'dubai'
};

export function CommandPalette() {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((value) => !value);
      }
      if (event.key === 'Escape') setOpen(false);
    };
    const onOpen = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('tivela:command', onOpen);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('tivela:command', onOpen);
    };
  }, []);

  const hits = useMemo(() => {
    const raw = query.trim().toLowerCase();
    const q = ALIASES[raw] ?? raw;
    const pages = PAGES.map((page) => ({ href: page.href, label: page[locale], kind: 'page' }));
    const cities = CITIES.map((city) => ({ href: `/marche/${city.slug}`, label: city[locale], kind: 'city' }));
    const emirates = UAE_EMIRATES.map((emirate) => ({
      href: emirate.hasZones ? `/marche/${emirate.slug}` : `/contact?coverage=${emirate.slug}`,
      label: emirate[locale],
      kind: 'emirate'
    }));
    const zones = MARKET_ZONES.map((zone) => ({ href: zonePath(zone), label: `${zoneName(zone, locale)} · ${zone.cityLabel[locale]}`, kind: 'zone' }));
    const all = [...pages, ...cities, ...emirates, ...zones];
    if (!q) return all.slice(0, 8);
    const parsed = parseNaturalQuery(query);
    const natural = parsed.city || parsed.budget || parsed.intent
      ? [
          { href: parsed.collectionHref, label: locale === 'en' ? `Search · ${query}` : locale === 'ar' ? `بحث · ${query}` : `Recherche · ${query}`, kind: 'search' },
          { href: parsed.mapHref, label: locale === 'en' ? `Map · ${query}` : locale === 'ar' ? `خريطة · ${query}` : `Carte · ${query}`, kind: 'search' }
        ]
      : [];
    return [...natural, ...all.filter((item) => item.label.toLowerCase().includes(q) || item.href.includes(q))].slice(0, 10);
  }, [query, locale]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] bg-ink/20 p-4 backdrop-blur-sm" onClick={() => setOpen(false)}>
      <div className="mx-auto mt-[12vh] max-w-xl rounded-[28px] glass-strong p-3" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2 rounded-2xl bg-white px-3">
          <Search size={16} className="text-muted" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={locale === 'ar' ? 'مدينة أو منطقة أو صفحة' : locale === 'en' ? 'City, zone or page' : 'Ville, zone ou page'}
            className="w-full bg-transparent py-3 text-sm outline-none"
          />
        </div>
        <ul className="mt-2 max-h-80 overflow-auto">
          {hits.map((hit) => (
            <li key={`${hit.kind}-${hit.href}-${hit.label}`}>
              <button
                type="button"
                className="flex w-full items-center justify-between rounded-2xl px-3 py-2.5 text-start text-sm hover:bg-white"
                onClick={() => {
                  setOpen(false);
                  router.push(hit.href);
                }}
              >
                <span>{hit.label}</span>
                <span className="text-[11px] uppercase tracking-[0.12em] text-muted">{hit.kind}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
