'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Check, Clock, Copy, MapPin, ShieldCheck, Users } from 'lucide-react';
import {
  BADGE_LABELS,
  LANGUAGE_LABELS,
  SPECIALTY_LABELS,
  TIER_LABELS,
  agencyInitials,
  cityLabel,
  loc,
  type AgencyLocale,
  type AgencyProfile
} from '@/data/agencies';
import { AgencyClaimCard } from '@/components/agencies/AgencyClaimCard';
import { AgencyContactPanel } from '@/components/agencies/AgencyContactPanel';
import { AgencyConversionCorridor } from '@/components/agencies/AgencyConversionCorridor';
import { InitialsMark } from '@/components/agencies/InitialsMark';
import {
  CORRIDOR_TERRITORIES,
  agencyDossierMetrics,
  formatPricePerSqm,
  priceJustification
} from '@/components/agencies/agency-dossier';
import { ArchitecturalFrame, FadeRise, StaggerGrid, StaggerItem } from '@/components/motion';

const COPY = {
  fr: {
    back: 'Annuaire des agences',
    verified: 'Agence vérifiée',
    independent: 'Conseiller indépendant',
    agency: 'Agence partenaire',
    showcase: 'Dossier vitrine Tivela — métriques indicatives, justifiées, en attente de vérification opérationnelle.',
    territories: 'Territoires actifs',
    corridor: 'Corridor Maroc ↔ Émirats',
    morocco: 'Maroc',
    uae: 'Émirats Arabes Unis',
    seats: 'Sièges équipe',
    seatsHint: 'Effectif nominatif du dossier (initiales, sans portraits inventés).',
    sla: 'SLA de réponse',
    slaHint: 'Délai moyen de première réponse déclaré sur le dossier vitrine.',
    listings: 'Biens au dossier',
    listingsHint: 'Nombre de biens publiés sur ce profil vitrine. Catalogue de démonstration, remplaçable.',
    price: 'Prix moyen / m² couvert',
    mandates: 'Mandats vérifiés',
    mandatesUnit: 'mandats actifs',
    mandatesHint: 'Mandats actifs déclarés sur le dossier vitrine. Note {rating} sur {reviews} avis. Indicateurs, non contractuels.',
    closing: 'Closing moyen',
    closingHint: 'Délai moyen déclaré entre mandat et signature, en jours. Indicateur vitrine, non contractuel.',
    days: 'jours',
    hours: 'h',
    languages: 'Langues',
    license: 'Licence & palier',
    team: 'La',
    teamAccent: 'maison',
    portfolio: 'Portefeuille',
    portfolioAccent: 'actif',
    viewListing: 'Voir le bien',
    share: 'Copier le lien du dossier',
    copied: 'Lien copié',
    caption: 'Photographie éditoriale Tivela'
  },
  en: {
    back: 'Agency directory',
    verified: 'Verified agency',
    independent: 'Independent advisor',
    agency: 'Partner agency',
    showcase: 'Tivela showcase dossier — indicative, justified metrics, pending operational verification.',
    territories: 'Active territories',
    corridor: 'Morocco ↔ UAE corridor',
    morocco: 'Morocco',
    uae: 'United Arab Emirates',
    seats: 'Team seats',
    seatsHint: 'Named headcount on the dossier (initials, no invented portraits).',
    sla: 'Response SLA',
    slaHint: 'Declared average first-response time on the showcase dossier.',
    listings: 'Dossier listings',
    listingsHint: 'Properties published on this showcase profile. Demo catalogue, replaceable.',
    price: 'Average covered price / m²',
    mandates: 'Verified mandates',
    mandatesUnit: 'active mandates',
    mandatesHint: 'Declared active mandates on the showcase dossier. Rating {rating} from {reviews} reviews. Indicative, not contractual.',
    closing: 'Average close',
    closingHint: 'Declared average time from mandate to signature, in days. Showcase indicator, not contractual.',
    days: 'days',
    hours: 'h',
    languages: 'Languages',
    license: 'Licence & tier',
    team: 'The',
    teamAccent: 'house',
    portfolio: 'Active',
    portfolioAccent: 'portfolio',
    viewListing: 'View the property',
    share: 'Copy the dossier link',
    copied: 'Link copied',
    caption: 'Tivela editorial photograph'
  },
  ar: {
    back: 'دليل الوكالات',
    verified: 'وكالة موثّقة',
    independent: 'مستشار مستقل',
    agency: 'وكالة شريكة',
    showcase: 'ملف عرض تيڤيلا — مؤشرات استرشادية ومبرَّرة، بانتظار التحقق التشغيلي.',
    territories: 'المناطق النشطة',
    corridor: 'ممر المغرب ↔ الإمارات',
    morocco: 'المغرب',
    uae: 'الإمارات العربية المتحدة',
    seats: 'مقاعد الفريق',
    seatsHint: 'العدد الاسمي في الملف (أحرف أولى، دون صور مختلقة).',
    sla: 'أجل الرد',
    slaHint: 'متوسط زمن أول رد معلن في ملف العرض.',
    listings: 'عقارات الملف',
    listingsHint: 'عدد العقارات المنشورة في ملف العرض. كتالوج تجريبي قابل للاستبدال.',
    price: 'متوسط السعر / م² المغطى',
    mandates: 'تفويضات موثّقة',
    mandatesUnit: 'تفويضاً نشطاً',
    mandatesHint: 'التفويضات النشطة المعلنة في ملف العرض. التقييم {rating} من {reviews} تقييماً. مؤشرات غير تعاقدية.',
    closing: 'متوسط الإغلاق',
    closingHint: 'متوسط المدة المعلنة بين التفويض والتوقيع، بالأيام. مؤشر عرض غير تعاقدي.',
    days: 'يوماً',
    hours: 'س',
    languages: 'اللغات',
    license: 'الرخصة والمستوى',
    team: 'فريق',
    teamAccent: 'الدار',
    portfolio: 'المحفظة',
    portfolioAccent: 'النشطة',
    viewListing: 'عرض العقار',
    share: 'نسخ رابط الملف',
    copied: 'تم نسخ الرابط',
    caption: 'صورة تحريرية من تيڤيلا'
  }
} as const;

export function AgencyProfileView({ locale, agency }: { locale: AgencyLocale; agency: AgencyProfile }) {
  const t = COPY[locale];
  const name = loc(locale, agency.name);
  const city = cityLabel(agency.city, locale);
  const metrics = agencyDossierMetrics(agency);
  const [copied, setCopied] = useState(false);
  const numberLocale = locale === 'ar' ? 'ar-MA' : locale === 'en' ? 'en-GB' : 'fr-MA';
  const marketLabel = agency.market === 'AE' ? t.uae : t.morocco;
  const listSep = locale === 'ar' ? '، ' : ' · ';
  const commaSep = locale === 'ar' ? '، ' : ', ';
  const territories = agency.areas.map((area) => loc(locale, area));
  const nameParts = name.split(' ').filter(Boolean);
  const lead = nameParts.slice(0, -1).join(' ') || name;
  const accent = nameParts.length > 1 ? nameParts.slice(-1)[0] : '';

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <article className="bg-[#FAF9F6] text-[#111111]">
      <header className="border-b border-[#E7E3DC]">
        <div className="mx-auto grid max-w-[1180px] items-stretch gap-10 px-4 py-10 md:px-8 lg:grid-cols-[1.12fr_0.88fr] lg:py-14">
          <FadeRise>
            <Link href={`/${locale}/agences`} className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">
              {t.back}
            </Link>
            <div className="mt-6 flex items-start gap-4">
              <InitialsMark initials={agencyInitials(name)} size="xl" />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E7E3DC] bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em]">
                    <ShieldCheck size={13} />
                    {t.verified}
                  </span>
                  <span className="rounded-full border border-[#E7E3DC] bg-white px-3 py-1 text-[11px] font-semibold">
                    {agency.kind === 'independent' ? t.independent : t.agency}
                  </span>
                  <span className="rounded-full border border-[#E7E3DC] bg-white px-3 py-1 text-[11px] font-semibold">
                    {loc(locale, TIER_LABELS[agency.tier])}
                  </span>
                </div>
                <h1 className={`mt-4 font-display text-[clamp(2rem,4.6vw,3.6rem)] font-semibold tracking-tight ${locale === 'ar' ? 'leading-[1.3]' : 'leading-[1.05]'}`}>
                  {lead}
                  {accent ? (
                    <>
                      {' '}
                      <em className="font-editorial">{accent}</em>
                    </>
                  ) : null}
                </h1>
                <p className="mt-3 text-sm text-[#5C5852]">
                  {city} · {marketLabel}
                </p>
              </div>
            </div>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed">{loc(locale, agency.tagline)}</p>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-[#5C5852]">{t.showcase}</p>

            <dl className="mt-8 grid gap-3 sm:grid-cols-3">
              <IdentityChip icon={<MapPin size={14} />} label={t.territories} value={territories.join(listSep)} />
              <IdentityChip icon={<Users size={14} />} label={t.seats} value={String(metrics.seats)} hint={t.seatsHint} />
              <IdentityChip
                icon={<Clock size={14} />}
                label={t.sla}
                value={`${metrics.slaHours} ${t.hours}`}
                hint={t.slaHint}
              />
            </dl>

            <div className="mt-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{t.corridor}</p>
              <p className="mt-2 text-sm leading-7 text-[#5C5852]">
                {t.morocco} — {CORRIDOR_TERRITORIES.morocco.map((item) => item[locale]).join(commaSep)}
                <span className="mx-2 text-[#E7E3DC]">|</span>
                {t.uae} — {CORRIDOR_TERRITORIES.uae.map((item) => item[locale]).join(commaSep)}
              </p>
            </div>
          </FadeRise>

          <figure>
            <ArchitecturalFrame
              src={agency.coverImage}
              alt={`${name} — ${city}`}
              priority
              className="aspect-[4/5] min-h-[280px] rounded-[28px] border border-[#E7E3DC] lg:min-h-[520px]"
              sizes="(min-width: 1024px) 40vw, 100vw"
            />
            <figcaption className="mt-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6B6B6B]">
              {t.caption} · {city}
            </figcaption>
          </figure>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1180px] gap-10 px-4 py-12 md:px-8 lg:grid-cols-[1.35fr_0.85fr] lg:py-16">
        <div>
          <StaggerGrid className="grid gap-4 sm:grid-cols-2">
            <StaggerItem className="h-full">
              <MetricCard
                label={t.listings}
                value={metrics.listings.toLocaleString(numberLocale)}
                hint={t.listingsHint}
              />
            </StaggerItem>
            <StaggerItem className="h-full">
              <MetricCard
                label={t.price}
                value={formatPricePerSqm(metrics.price.average, metrics.price.currency, locale)}
                hint={priceJustification(locale, metrics.price)}
              />
            </StaggerItem>
            <StaggerItem className="h-full">
              <MetricCard
                label={t.mandates}
                value={`${metrics.mandates.toLocaleString(numberLocale)} ${t.mandatesUnit}`}
                hint={t.mandatesHint
                  .replace('{rating}', metrics.rating.toLocaleString(numberLocale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }))
                  .replace('{reviews}', String(metrics.reviewCount))}
              />
            </StaggerItem>
            <StaggerItem className="h-full">
              <MetricCard
                label={t.closing}
                value={`${metrics.closingDays.toLocaleString(numberLocale)} ${t.days}`}
                hint={t.closingHint}
              />
            </StaggerItem>
          </StaggerGrid>

          <p className="mt-8 text-sm leading-7 text-[#5C5852]">{loc(locale, agency.bio)}</p>
          <p className="mt-4 text-xs text-[#6B6B6B]">
            {t.license} — {loc(locale, agency.licenseLabel)} · {city}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {agency.badges.map((badge) => (
              <span key={badge} className="inline-flex items-center gap-1 rounded-full border border-[#E7E3DC] bg-white px-3 py-1 text-xs font-semibold">
                <ShieldCheck size={13} />
                {loc(locale, BADGE_LABELS[badge])}
              </span>
            ))}
            {agency.specialties.map((specialty) => (
              <span key={specialty} className="rounded-full border border-[#E7E3DC] bg-white px-3 py-1 text-xs">
                {loc(locale, SPECIALTY_LABELS[specialty])}
              </span>
            ))}
              <span className="rounded-full border border-[#E7E3DC] bg-white px-3 py-1 text-xs">
              {t.languages} · {agency.languages.map((language) => LANGUAGE_LABELS[language]).join(listSep)}
            </span>
          </div>

          <section className="mt-14">
            <FadeRise>
              <h2 className="font-display text-3xl font-semibold tracking-tight">
                {t.team} <em className="font-editorial">{t.teamAccent}</em>
              </h2>
            </FadeRise>
            <StaggerGrid className="mt-6 grid gap-3 sm:grid-cols-2">
              {agency.team.map((member) => (
                <StaggerItem key={member.initials + loc(locale, member.role)}>
                  <div className="flex items-center gap-3 rounded-[24px] border border-[#E7E3DC] bg-white p-4">
                    <InitialsMark initials={member.initials} />
                    <div>
                      <p className="text-sm font-semibold tracking-[0.14em]">{member.initials}</p>
                      <p className="text-xs text-[#5C5852]">{loc(locale, member.role)}</p>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </section>

          <section className="mt-14">
            <FadeRise>
              <h2 className="font-display text-3xl font-semibold tracking-tight">
                {t.portfolio} <em className="font-editorial">{t.portfolioAccent}</em>
              </h2>
            </FadeRise>
            <StaggerGrid className="mt-6 grid gap-4 sm:grid-cols-2">
              {agency.portfolio.map((item) => (
                <StaggerItem key={loc(locale, item.title)} className="h-full">
                  <div className="flex h-full flex-col overflow-hidden rounded-[28px] border border-[#E7E3DC] bg-white">
                    <div className="relative h-44">
                      <Image src={item.image} alt="" fill className="object-cover" sizes="(min-width: 640px) 40vw, 100vw" />
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-sm font-semibold">{loc(locale, item.title)}</p>
                      <p className="mt-1 text-xs text-[#5C5852]">
                        {loc(locale, item.area)} · {loc(locale, item.category)} · {locale === 'ar' ? item.surface.replace(/m²/g, 'م²') : item.surface}
                      </p>
                      {item.collectionSlug ? (
                        <Link href={`/${locale}/collection/${item.collectionSlug}`} className="mt-3 inline-block text-xs font-semibold">
                          {t.viewListing} ↗
                        </Link>
                      ) : null}
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
          <AgencyConversionCorridor locale={locale} agencyName={name} agencySlug={agency.slug} slaHours={metrics.slaHours} />
          <AgencyContactPanel locale={locale} agencyName={name} agencySlug={agency.slug} defaultIntent="contact" />
          <button
            type="button"
            onClick={copyLink}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#E7E3DC] bg-white px-5 py-3 text-sm font-semibold"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? t.copied : t.share}
          </button>
        </aside>
      </div>

      <AgencyClaimCard locale={locale} />
    </article>
  );
}

function IdentityChip({
  icon,
  label,
  value,
  hint
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-[24px] border border-[#E7E3DC] bg-white p-4">
      <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">
        {icon}
        {label}
      </dt>
      <dd className="mt-2 text-sm font-semibold leading-6">{value}</dd>
      {hint ? <p className="mt-2 text-[11px] leading-5 text-[#6B6B6B]">{hint}</p> : null}
    </div>
  );
}

function MetricCard({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="h-full rounded-[24px] border border-[#E7E3DC] bg-white p-5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">{label}</p>
      <p className="mt-2 text-lg font-semibold tabular-nums">{value}</p>
      <p className="mt-3 text-xs leading-6 text-[#6B6B6B]">{hint}</p>
    </div>
  );
}
