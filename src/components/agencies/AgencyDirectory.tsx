'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { KeyRound, Landmark, MapPin, Search, ShieldCheck, Users } from 'lucide-react';
import type { PublicAgency } from '@/lib/types';
import { InitialsMark } from '@/components/agencies/InitialsMark';
import { MagneticLink } from '@/components/agencies/MagneticLink';
import {
  countryLabel,
  intlTagOf,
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
    noMatch: 'Aucune agence vérifiée ne correspond à ces filtres.',
    license: 'Licence',
    seats: 'sièges',
    open: 'Voir le profil',
    emptyEyebrow: 'Réseau d’agences vérifiées — ouverture par invitation',
    emptyTitleBefore: 'Un annuaire qui ne publie',
    emptyTitleAccent: 'que du vérifié',
    emptyLead:
      'Chaque profil Tivela passe trois contrôles avant d’apparaître ici : licence et identité du titulaire, mandats réellement détenus, délais de réponse mesurés en exploitation. Tant qu’une agence n’a pas franchi ces trois seuils, elle n’est pas dans l’annuaire — aucune note, aucun mandat, aucun délai n’est affiché par défaut.',
    emptyS1: 'Licence & identité contrôlées',
    emptyS1Hint: 'Le numéro de licence est vérifié et publié sur le dossier public.',
    emptyS2: 'Mandats réels vérifiés',
    emptyS2Hint: 'Seuls les mandats effectivement détenus apparaissent sur le profil.',
    emptyS3: 'Délais mesurés, pas déclarés',
    emptyS3Hint: 'Les temps de réponse et de closing sont mesurés en exploitation, jamais saisis à la main.',
    emptyCtaOwner: 'Vous dirigez une agence ? Rejoignez le réseau',
    emptyCtaSell: 'Vendre en 30 secondes',
    emptyCtaPricing: 'Voir les tarifs'
  },
  en: {
    search: 'Agency, city…',
    market: 'Market',
    allMarkets: 'Morocco & United Arab Emirates',
    morocco: 'Morocco',
    uae: 'United Arab Emirates',
    reset: 'Reset',
    results: 'verified agencies',
    noMatch: 'No verified agency matches these filters.',
    license: 'Licence',
    seats: 'seats',
    open: 'View profile',
    emptyEyebrow: 'Verified agency network — invite-only opening',
    emptyTitleBefore: 'A directory that only publishes',
    emptyTitleAccent: 'the verified',
    emptyLead:
      'Every Tivela profile clears three checks before appearing here: licence and identity of the holder, mandates actually held, response times measured in operation. Until an agency passes these three gates, it is not in the directory — no rating, mandate or turnaround is displayed by default.',
    emptyS1: 'Checked licence & identity',
    emptyS1Hint: 'The licence number is verified and published on the public dossier.',
    emptyS2: 'Real mandates verified',
    emptyS2Hint: 'Only mandates actually held appear on the profile.',
    emptyS3: 'Measured, not declared, timings',
    emptyS3Hint: 'Response and closing times are measured in operation, never hand-entered.',
    emptyCtaOwner: 'Run an agency? Join the network',
    emptyCtaSell: 'Sell in 30 seconds',
    emptyCtaPricing: 'View pricing'
  },
  ar: {
    search: 'وكالة أو مدينة…',
    market: 'السوق',
    allMarkets: 'المغرب والإمارات العربية المتحدة',
    morocco: 'المغرب',
    uae: 'الإمارات العربية المتحدة',
    reset: 'إعادة الضبط',
    results: 'وكالات موثّقة',
    noMatch: 'لا وكالة موثّقة تطابق هذه المرشحات.',
    license: 'الرخصة',
    seats: 'مقاعد',
    open: 'عرض الملف',
    emptyEyebrow: 'شبكة وكالات موثّقة — افتتاح بالدعوة',
    emptyTitleBefore: 'دليل لا ينشر إلا',
    emptyTitleAccent: 'الموثّق',
    emptyLead:
      'يجتاز كل ملف في تيڤيلا ثلاث مراحل قبل ظهوره هنا: الرخصة وهوية صاحبها، والتفويضات الممتلكة فعلاً، وآجال الرد المقيسة في التشغيل. ما لم تجتز الوكالة هذه المراحل الثلاث فهي ليست في الدليل — ولا يُعرض أي تقييم أو تفويض أو أجل افتراضياً.',
    emptyS1: 'رخصة وهوية مراقبتان',
    emptyS1Hint: 'يُتحقق من رقم الرخصة ويُنشر في الملف العام.',
    emptyS2: 'تفويضات حقيقية موثّقة',
    emptyS2Hint: 'لا تظهر في الملف إلا التفويضات الممتلكة فعلاً.',
    emptyS3: 'آجال مقيسة لا معلنة',
    emptyS3Hint: 'تُقاس أزمنة الرد والإغلاق في التشغيل ولا تُدخل يدوياً أبداً.',
    emptyCtaOwner: 'تدير وكالة؟ انضم إلى الشبكة',
    emptyCtaSell: 'بيع سريع في 30 ثانية',
    emptyCtaPricing: 'عرض الأسعار'
  }
} as const;

export function AgencyDirectory({ locale, agencies }: { locale: AgencyLocale; agencies: PublicAgency[] }) {
  const t = COPY[locale];
  const numberLocale = intlTagOf(locale);
  const [query, setQuery] = useState('');
  const [market, setMarket] = useState<'all' | 'MA' | 'AE'>('all');

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return agencies.filter((agency) => {
      if (market !== 'all' && agency.country !== market) return false;
      if (!needle) return true;
      return (
        agency.name.toLowerCase().includes(needle) ||
        agency.city.toLowerCase().includes(needle) ||
        (agency.license_number ?? '').toLowerCase().includes(needle)
      );
    });
  }, [agencies, query, market]);

  /* État vide guidé : aucune agence réelle vérifiée en base aujourd'hui.
     On convertit le visiteur au lieu d'afficher des profils fabriqués. */
  if (agencies.length === 0) {
    return (
      <FadeRise>
        <section className="overflow-hidden rounded-[32px] border border-[#E7E1D8] bg-white shadow-card">
          <div className="grid gap-10 px-6 py-12 md:px-12 md:py-16 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">{t.emptyEyebrow}</p>
              <h2 className={`mt-5 font-display text-[clamp(1.9rem,3.6vw,3rem)] font-semibold tracking-tight ${locale === 'ar' ? 'leading-[1.35]' : 'leading-[1.1]'}`}>
                {t.emptyTitleBefore} <em className="font-editorial">{t.emptyTitleAccent}</em>
              </h2>
              <p className="mt-5 max-w-xl text-sm leading-7 text-[#5C5852]">{t.emptyLead}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <MagneticLink href="/pour-agences" className="bg-[#111111] text-white hover:bg-black">
                  {t.emptyCtaOwner}
                </MagneticLink>
                <MagneticLink href="/tarifs" className="border border-[#E7E1D8] bg-[#FAF9F6] text-[#111111]">
                  {t.emptyCtaPricing}
                </MagneticLink>
              </div>
            </div>
            <div className="space-y-3">
              {[
                { icon: <Landmark size={16} />, title: t.emptyS1, hint: t.emptyS1Hint },
                { icon: <KeyRound size={16} />, title: t.emptyS2, hint: t.emptyS2Hint },
                { icon: <ShieldCheck size={16} />, title: t.emptyS3, hint: t.emptyS3Hint }
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-4 rounded-[24px] border border-[#E7E1D8] bg-[#FAF9F6] p-5">
                  <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-[#111111] shadow-[inset_0_0_0_1px_#E7E1D8]">
                    {item.icon}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{item.title}</p>
                    <p className="mt-1 text-sm leading-6 text-[#5C5852]">{item.hint}</p>
                  </div>
                </div>
              ))}
              <div className="flex flex-wrap gap-3 pt-2">
                <MagneticLink href="/vendre-express" className="border border-[#E7E1D8] bg-white text-[#111111]">
                  {t.emptyCtaSell}
                </MagneticLink>
                <MagneticLink href="/workspace/agence" className="border border-[#E7E1D8] bg-white text-[#111111]">
                  {locale === 'en' ? 'Agency workspace ↗' : locale === 'ar' ? 'مساحة الوكالة ↗' : 'Espace agence ↗'}
                </MagneticLink>
              </div>
            </div>
          </div>
        </section>
      </FadeRise>
    );
  }

  return (
    <div>
      <FadeRise>
        <div className="rounded-[32px] border border-line bg-white/80 p-5 shadow-card backdrop-blur-md md:p-7">
          <label className="relative block">
            <Search size={16} className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-muted" />
            <input
              className="input !rounded-full !ps-11"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.search}
            />
          </label>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="field-label">{t.market}</span>
              <select
                className="input"
                value={market}
                onChange={(e) => setMarket(e.target.value as 'all' | 'MA' | 'AE')}
              >
                <option value="all">{t.allMarkets}</option>
                <option value="MA">{t.morocco}</option>
                <option value="AE">{t.uae}</option>
              </select>
            </label>
            <div className="flex items-end">
              <button
                type="button"
                className="!w-full rounded-full border border-line bg-[#F6F1E8] px-5 py-3 text-sm font-semibold text-ink hover:border-ink"
                onClick={() => {
                  setQuery('');
                  setMarket('all');
                }}
              >
                {t.reset}
              </button>
            </div>
          </div>
        </div>
      </FadeRise>

      <p className="mt-8 text-sm text-muted">
        <AnimatedCounter value={results.length} locale={numberLocale} className="font-semibold text-ink" /> {t.results}
      </p>

      {results.length === 0 ? (
        <div className="mt-6 rounded-[28px] border border-line bg-white px-6 py-16 text-center text-sm text-muted shadow-card">{t.noMatch}</div>
      ) : (
        <StaggerGrid className="mt-5 grid gap-5 md:grid-cols-2" key={results.map((a) => a.slug).join('|') || 'empty'}>
          {results.map((agency) => {
            const tier = planTierLabel(agency.plan_tier);
            return (
              <StaggerItem key={agency.slug}>
                <Link
                  href={`/${locale}/agences/${agency.slug}`}
                  className="group block overflow-hidden rounded-[28px] border border-line bg-white p-5 shadow-card transition hover:shadow-lift md:p-6"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <InitialsMark initials={agency.name.slice(0, 2).toUpperCase()} size="sm" />
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-canvas px-2.5 py-1 text-[11px] font-semibold">
                        <ShieldCheck size={12} />
                        {locale === 'ar' ? 'موثّقة' : locale === 'en' ? 'Verified' : 'Vérifiée'}
                      </span>
                    </div>
                    {tier ? <span className="rounded-full bg-canvas px-2.5 py-1 text-[11px] font-semibold">{tier}</span> : null}
                  </div>
                  <h2 className="mt-4 font-display text-2xl font-semibold tracking-tight">{agency.name}</h2>
                  <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
                    <MapPin size={14} />
                    {agency.city} · {countryLabel(agency.country, locale)}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {agency.license_number ? (
                      <span className="glass inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold">
                        <Landmark size={12} />
                        {t.license} {agency.license_number}
                      </span>
                    ) : null}
                    {agency.max_seats ? (
                      <span className="glass inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold tabular-nums">
                        <Users size={12} />
                        <AnimatedCounter value={agency.max_seats} locale={numberLocale} /> {t.seats}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-5 text-sm font-semibold">{t.open} ↗</p>
                </Link>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      )}
    </div>
  );
}
