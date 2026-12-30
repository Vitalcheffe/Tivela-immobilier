'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { MapPin, Search, ShieldCheck } from 'lucide-react';
import type { PublicAgency } from '@/lib/types';
import { InitialsMark } from '@/components/agencies/InitialsMark';
import {
  agencyInitials,
  countryLabel,
  planTierLabel,
  type AgencyLocale
} from '@/components/agencies/agency-locale';
import { AnimatedCounter, FadeRise, StaggerGrid, StaggerItem } from '@/components/motion';

const COPY = {
  fr: {
    search: 'Agence, ville…',
    market: 'Marché',
    allMarkets: 'Maroc & Émirats Arabes Unis',
    morocco: 'Maroc',
    uae: 'Émirats Arabes Unis',
    reset: 'Réinitialiser',
    results: 'agences vérifiées',
    empty: 'Aucune agence vérifiée n’est encore publiée.',
    emptyLead: 'L’annuaire n’affiche que des profils contrôlés. Revenez lorsque les premières agences seront validées.',
    license: 'Licence',
    seats: 'sièges',
    open: 'Voir le profil'
  },
  en: {
    search: 'Agency, city…',
    market: 'Market',
    allMarkets: 'Morocco & United Arab Emirates',
    morocco: 'Morocco',
    uae: 'United Arab Emirates',
    reset: 'Reset',
    results: 'verified agencies',
    empty: 'No verified agency is published yet.',
    emptyLead: 'The directory only shows checked profiles. Come back once the first agencies are validated.',
    license: 'Licence',
    seats: 'seats',
    open: 'View profile'
  },
  ar: {
    search: 'وكالة أو مدينة…',
    market: 'السوق',
    allMarkets: 'المغرب والإمارات العربية المتحدة',
    morocco: 'المغرب',
    uae: 'الإمارات العربية المتحدة',
    reset: 'إعادة الضبط',
    results: 'وكالات موثّقة',
    empty: 'لا وكالة موثّقة منشورة بعد.',
    emptyLead: 'لا يعرض الدليل إلا الملفات المراقبة. عودوا بعد اعتماد الوكالات الأولى.',
    license: 'الرخصة',
    seats: 'مقاعد',
    open: 'عرض الملف'
  }
} as const;

export function AgencyDirectory({ locale, agencies }: { locale: AgencyLocale; agencies: PublicAgency[] }) {
  const t = COPY[locale];
  const numberLocale = locale === 'ar' ? 'ar-MA' : locale === 'en' ? 'en-GB' : 'fr-MA';
  const [query, setQuery] = useState('');
  const [market, setMarket] = useState<'all' | 'MA' | 'AE'>('all');

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return agencies.filter((agency) => {
      if (market !== 'all' && agency.country !== market) return false;
      if (!needle) return true;
      return agency.name.toLowerCase().includes(needle) || agency.city.toLowerCase().includes(needle);
    });
  }, [agencies, market, query]);

  return (
    <div>
      {agencies.length === 0 ? null : (
      <FadeRise>
        <div className="rounded-[32px] border border-line bg-white/80 p-5 shadow-card backdrop-blur-md md:p-7">
          <label className="relative block">
            <Search size={16} className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-muted" />
            <input className="input !rounded-full !ps-11" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.search} />
          </label>
          <div className="mt-4 flex flex-wrap gap-2">
            {([
              ['all', t.allMarkets],
              ['MA', t.morocco],
              ['AE', t.uae]
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMarket(id)}
                className={`rounded-full px-4 py-2 text-sm font-semibold ${market === id ? 'bg-ink text-white' : 'border border-line bg-white'}`}
              >
                {label}
              </button>
            ))}
            <button type="button" className="rounded-full px-4 py-2 text-sm font-semibold text-muted" onClick={() => { setQuery(''); setMarket('all'); }}>
              {t.reset}
            </button>
          </div>
        </div>
      </FadeRise>
      )}

      {agencies.length === 0 ? null : (
      <p className="mt-8 text-sm text-muted">
        <AnimatedCounter value={results.length} locale={numberLocale} className="font-semibold text-ink" /> {t.results}
      </p>
      )}

      {results.length === 0 ? (
        <div className="mt-6 rounded-[28px] border border-line bg-white px-6 py-16 text-center shadow-card">
          <p className="text-sm font-semibold text-ink">{t.empty}</p>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-muted">{t.emptyLead}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href={`/${locale}/pour-agences`} className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white">{locale === 'en' ? 'Join the network' : locale === 'ar' ? 'انضم إلى الشبكة' : 'Rejoindre le réseau'}</Link>
            <Link href={`/${locale}/contact`} className="rounded-full border border-line px-4 py-2 text-sm font-semibold">{locale === 'en' ? 'Contact' : locale === 'ar' ? 'تواصل' : 'Contact'}</Link>
          </div>
        </div>
      ) : (
        <StaggerGrid className="mt-5 grid gap-5 md:grid-cols-2">
          {results.map((agency) => (
            <StaggerItem key={agency.slug}>
              <Link href={`/${locale}/agences/${agency.slug}`} className="block rounded-[28px] border border-line bg-white p-5 shadow-card transition hover:shadow-lift md:p-6">
                <div className="flex items-center gap-3">
                  <InitialsMark initials={agencyInitials(agency.name)} size="sm" />
                  <div>
                    <h2 className="font-display text-2xl font-semibold tracking-tight">{agency.name}</h2>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                      <MapPin size={13} />
                      {agency.city} · {countryLabel(agency.country, locale)}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {agency.verified ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-canvas px-2.5 py-1 text-[11px] font-semibold">
                      <ShieldCheck size={12} />
                      {locale === 'en' ? 'Verified' : locale === 'ar' ? 'موثّق' : 'Vérifié'}
                    </span>
                  ) : null}
                  {agency.license_number ? (
                    <span className="rounded-full bg-canvas px-2.5 py-1 text-[11px] font-semibold">{t.license} {agency.license_number}</span>
                  ) : null}
                  {agency.plan_tier ? (
                    <span className="rounded-full bg-canvas px-2.5 py-1 text-[11px] font-semibold">{planTierLabel(agency.plan_tier)}</span>
                  ) : null}
                  {agency.max_seats != null ? (
                    <span className="rounded-full bg-canvas px-2.5 py-1 text-[11px] font-semibold">{agency.max_seats} {t.seats}</span>
                  ) : null}
                </div>
                <p className="mt-5 text-sm font-semibold">{t.open} ↗</p>
              </Link>
            </StaggerItem>
          ))}
        </StaggerGrid>
      )}
    </div>
  );
}
