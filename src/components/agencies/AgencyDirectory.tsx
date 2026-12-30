'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Clock, MapPin, Search, ShieldCheck, Star } from 'lucide-react';
import {
  AGENCY_CITIES,
  BADGE_LABELS,
  EMPTY_FILTERS,
  LANGUAGE_LABELS,
  SPECIALTY_LABELS,
  agencies,
  agencyInitials,
  cityLabel,
  filterAgencies,
  loc,
  type AgencyBadge,
  type AgencyFilters,
  type AgencyLanguage,
  type AgencyLocale,
  type AgencySpecialty,
  type MandateFilter
} from '@/data/agencies';
import { InitialsMark } from '@/components/agencies/InitialsMark';
import { AnimatedCounter, FadeRise, MagneticButton, StaggerGrid, StaggerItem } from '@/components/motion';

const COPY = {
  fr: {
    search: 'Agence, quartier, spécialité…',
    market: 'Marché',
    allMarkets: 'Maroc & Émirats Arabes Unis',
    morocco: 'Maroc',
    dubai: 'Émirats Arabes Unis',
    city: 'Ville',
    allCities: 'Toutes les villes',
    specialty: 'Spécialité',
    allSpecialties: 'Toutes spécialités',
    badge: 'Badge',
    allBadges: 'Tous les badges',
    language: 'Langue',
    allLanguages: 'Toutes langues',
    response: 'Délai de réponse',
    allResponse: 'Tous délais',
    under1: 'Moins d’1 h',
    under4: 'Moins de 4 h',
    sameDay: 'Dans la journée',
    mandates: 'Mandats actifs',
    anyMandates: 'Tous volumes',
    m5: '5+',
    m10: '10+',
    m15: '15+',
    reset: 'Réinitialiser',
    results: 'profils',
    empty: 'Aucun profil ne correspond à ces filtres.',
    mandatesLabel: 'mandats',
    days: 'j. de closing',
    independent: 'Conseiller indépendant',
    agency: 'Agence partenaire',
    open: 'Voir le profil',
    filters: 'Affiner l’annuaire'
  },
  en: {
    search: 'Agency, district, specialty…',
    market: 'Market',
    allMarkets: 'Morocco & United Arab Emirates',
    morocco: 'Morocco',
    dubai: 'United Arab Emirates',
    city: 'City',
    allCities: 'All cities',
    specialty: 'Specialty',
    allSpecialties: 'All specialties',
    badge: 'Badge',
    allBadges: 'All badges',
    language: 'Language',
    allLanguages: 'All languages',
    response: 'Response time',
    allResponse: 'Any response time',
    under1: 'Under 1 hour',
    under4: 'Under 4 hours',
    sameDay: 'Same day',
    mandates: 'Active mandates',
    anyMandates: 'Any volume',
    m5: '5+',
    m10: '10+',
    m15: '15+',
    reset: 'Reset',
    results: 'profiles',
    empty: 'No profile matches these filters.',
    mandatesLabel: 'mandates',
    days: 'closing days',
    independent: 'Independent advisor',
    agency: 'Partner agency',
    open: 'View profile',
    filters: 'Refine the directory'
  },
  ar: {
    search: 'وكالة أو حي أو تخصص…',
    market: 'السوق',
    allMarkets: 'المغرب والإمارات العربية المتحدة',
    morocco: 'المغرب',
    dubai: 'الإمارات العربية المتحدة',
    city: 'المدينة',
    allCities: 'كل المدن',
    specialty: 'التخصص',
    allSpecialties: 'كل التخصصات',
    badge: 'الشارة',
    allBadges: 'كل الشارات',
    language: 'اللغة',
    allLanguages: 'كل اللغات',
    response: 'زمن الرد',
    allResponse: 'كل الآجال',
    under1: 'أقل من ساعة',
    under4: 'أقل من 4 ساعات',
    sameDay: 'خلال اليوم',
    mandates: 'التفويضات النشطة',
    anyMandates: 'كل الأحجام',
    m5: '+5',
    m10: '+10',
    m15: '+15',
    reset: 'إعادة الضبط',
    results: 'ملفاً',
    empty: 'لا يوجد ملف يطابق هذه المرشحات.',
    mandatesLabel: 'تفويضات',
    days: 'يوم إغلاق',
    independent: 'مستشار مستقل',
    agency: 'وكالة شريكة',
    open: 'عرض الملف',
    filters: 'تصفية الدليل'
  }
} as const;

export function AgencyDirectory({ locale }: { locale: AgencyLocale }) {
  const t = COPY[locale];
  const [filters, setFilters] = useState<AgencyFilters>(EMPTY_FILTERS);
  const results = useMemo(() => filterAgencies(agencies, filters, locale), [filters, locale]);
  const numberLocale = locale === 'ar' ? 'ar-MA' : locale === 'en' ? 'en-GB' : 'fr-MA';
  const resultKey = results.map((agency) => agency.slug).join('|') || 'empty';

  function patch(partial: Partial<AgencyFilters>) {
    setFilters((prev) => ({ ...prev, ...partial }));
  }

  return (
    <div>
      <FadeRise>
        <div className="rounded-[32px] border border-line bg-white/80 p-5 shadow-card backdrop-blur-md md:p-7">
          <p className="eyebrow mb-4">{t.filters}</p>
          <label className="relative block">
            <Search size={16} className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-muted" />
            <input
              className="input !rounded-full !ps-11"
              value={filters.query}
              onChange={(e) => patch({ query: e.target.value })}
              placeholder={t.search}
            />
          </label>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <FilterSelect
              label={t.market}
              value={filters.market}
              onChange={(v) => patch({ market: v as AgencyFilters['market'], city: 'all' })}
              options={[
                ['all', t.allMarkets],
                ['MA', t.morocco],
                ['AE', t.dubai]
              ]}
            />
            <FilterSelect
              label={t.city}
              value={filters.city}
              onChange={(v) => patch({ city: v as AgencyFilters['city'] })}
              options={[
                ['all', t.allCities],
                ...AGENCY_CITIES.filter((c) => filters.market === 'all' || c.market === filters.market).map(
                  (c) => [c.slug, loc(locale, c.label)] as [string, string]
                )
              ]}
            />
            <FilterSelect
              label={t.specialty}
              value={filters.specialty}
              onChange={(v) => patch({ specialty: v as AgencyFilters['specialty'] })}
              options={[
                ['all', t.allSpecialties],
                ...(['villas', 'penthouses', 'off_plan', 'mre'] as AgencySpecialty[]).map(
                  (s) => [s, loc(locale, SPECIALTY_LABELS[s])] as [string, string]
                )
              ]}
            />
            <FilterSelect
              label={t.badge}
              value={filters.badge}
              onChange={(v) => patch({ badge: v as AgencyFilters['badge'] })}
              options={[
                ['all', t.allBadges],
                ...(['verified', 'top_closer'] as AgencyBadge[]).map(
                  (b) => [b, loc(locale, BADGE_LABELS[b])] as [string, string]
                )
              ]}
            />
            <FilterSelect
              label={t.language}
              value={filters.language}
              onChange={(v) => patch({ language: v as AgencyFilters['language'] })}
              options={[
                ['all', t.allLanguages],
                ...(['fr', 'en', 'ar'] as AgencyLanguage[]).map((l) => [l, LANGUAGE_LABELS[l]] as [string, string])
              ]}
            />
            <FilterSelect
              label={t.response}
              value={filters.response}
              onChange={(v) => patch({ response: v as AgencyFilters['response'] })}
              options={[
                ['all', t.allResponse],
                ['under_1h', t.under1],
                ['under_4h', t.under4],
                ['same_day', t.sameDay]
              ]}
            />
            <FilterSelect
              label={t.mandates}
              value={filters.mandates}
              onChange={(v) => patch({ mandates: v as MandateFilter })}
              options={[
                ['any', t.anyMandates],
                ['5', t.m5],
                ['10', t.m10],
                ['15', t.m15]
              ]}
            />
            <div className="flex items-end">
              <MagneticButton
                type="button"
                className="!w-full !border-line bg-[#F6F1E8] !px-5 !py-3 !tracking-normal text-ink hover:border-ink"
                onClick={() => setFilters(EMPTY_FILTERS)}
              >
                {t.reset}
              </MagneticButton>
            </div>
          </div>
        </div>
      </FadeRise>

      <p className="mt-8 text-sm text-muted">
        <AnimatedCounter value={results.length} locale={numberLocale} className="font-semibold text-ink" /> {t.results}
      </p>

      {results.length === 0 ? (
        <div className="mt-6 rounded-[28px] border border-line bg-white px-6 py-16 text-center text-sm text-muted shadow-card">{t.empty}</div>
      ) : (
        <StaggerGrid key={resultKey} className="mt-5 grid gap-5 md:grid-cols-2">
          {results.map((agency) => {
            const name = loc(locale, agency.name);
            return (
              <StaggerItem key={agency.slug}>
                <Link
                  href={`/${locale}/agences/${agency.slug}`}
                  className="group block overflow-hidden rounded-[28px] border border-line bg-white shadow-card transition hover:shadow-lift"
                >
                  <div className="relative h-48">
                    <Image src={agency.coverImage} alt="" fill className="object-cover transition duration-700 group-hover:scale-[1.03]" sizes="(min-width: 768px) 50vw, 100vw" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
                    <div className="absolute bottom-3 start-3 flex items-center gap-2">
                      <InitialsMark initials={agencyInitials(name)} size="sm" />
                      <span className="glass rounded-full px-2.5 py-1 text-[11px] font-semibold">
                        {agency.kind === 'independent' ? t.independent : t.agency}
                      </span>
                    </div>
                  </div>
                  <div className="p-5 md:p-6">
                    <div className="flex flex-wrap gap-1.5">
                      {agency.badges.map((badge) => (
                        <span key={badge} className="inline-flex items-center gap-1 rounded-full bg-canvas px-2.5 py-1 text-[11px] font-semibold">
                          <ShieldCheck size={12} />
                          {loc(locale, BADGE_LABELS[badge])}
                        </span>
                      ))}
                    </div>
                    <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight">{name}</h2>
                    <p className="mt-1 text-sm leading-6 text-muted">{loc(locale, agency.tagline)}</p>
                    <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
                      <MapPin size={13} />
                      {cityLabel(agency.city, locale)} · {agency.areas.map((a) => loc(locale, a)).join(' · ')}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <span className="glass inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold">
                        <Star size={12} className="text-gold" />
                        {agency.rating.toFixed(1)} · {agency.reviewCount}
                      </span>
                      <span className="glass inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold">
                        <Clock size={12} />
                        {agency.responseHours} {locale === 'ar' ? 'س' : 'h'}
                      </span>
                      <span className="glass inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold tabular-nums">
                        <AnimatedCounter value={agency.activeMandates} locale={numberLocale} /> {t.mandatesLabel}
                      </span>
                      <span className="glass inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold tabular-nums">
                        <AnimatedCounter value={agency.avgClosingDays} locale={numberLocale} /> {t.days}
                      </span>
                    </div>
                    <p className="mt-5 text-sm font-semibold">{t.open} ↗</p>
                  </div>
                </Link>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      )}
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: [string, string][];
}) {
  return (
    <label className="block">
      <span className="field-label">{label}</span>
      <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
}
