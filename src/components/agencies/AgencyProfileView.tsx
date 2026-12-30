'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Check, Clock, Copy, MapPin, Share2, ShieldCheck, Star } from 'lucide-react';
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
import { AgencyContactPanel } from '@/components/agencies/AgencyContactPanel';
import { InitialsMark } from '@/components/agencies/InitialsMark';
import { MagneticLink } from '@/components/agencies/MagneticLink';
import { AnimatedCounter, FadeRise, MagneticButton, StaggerGrid, StaggerItem } from '@/components/motion';

const COPY = {
  fr: {
    back: 'Annuaire des agences',
    showcase: 'Profil vitrine Tivela — métriques indicatives, en attente de vérification opérationnelle.',
    independent: 'Conseiller indépendant',
    agency: 'Agence partenaire',
    areas: 'Zones couvertes',
    closing: 'Délai moyen de closing',
    days: 'jours',
    rating: 'Note clients vérifiée',
    reviews: 'avis',
    response: 'Réponse',
    mandates: 'Mandats actifs',
    languages: 'Langues',
    team: 'Équipe',
    teamAccent: 'maison',
    portfolio: 'Portefeuille',
    portfolioAccent: 'actif',
    viewListing: 'Voir le bien',
    share: 'Partager ce profil',
    copied: 'Lien copié',
    whatsapp: 'Partager sur WhatsApp',
    license: 'Licence & palier',
    hours: 'h',
    corridor: 'Maroc & Émirats Arabes Unis'
  },
  en: {
    back: 'Agency directory',
    showcase: 'Tivela showcase profile — indicative metrics, pending operational verification.',
    independent: 'Independent advisor',
    agency: 'Partner agency',
    areas: 'Areas covered',
    closing: 'Average closing time',
    days: 'days',
    rating: 'Verified client rating',
    reviews: 'reviews',
    response: 'Response',
    mandates: 'Active mandates',
    languages: 'Languages',
    team: 'The',
    teamAccent: 'house',
    portfolio: 'Active',
    portfolioAccent: 'portfolio',
    viewListing: 'View the property',
    share: 'Share this profile',
    copied: 'Link copied',
    whatsapp: 'Share on WhatsApp',
    license: 'Licence & tier',
    hours: 'h',
    corridor: 'Morocco & United Arab Emirates'
  },
  ar: {
    back: 'دليل الوكالات',
    showcase: 'ملف عرض تيڤيلا — مؤشرات استرشادية، بانتظار التحقق التشغيلي.',
    independent: 'مستشار مستقل',
    agency: 'وكالة شريكة',
    areas: 'المناطق المغطاة',
    closing: 'متوسط مدة الإغلاق',
    days: 'يوماً',
    rating: 'تقييم العملاء الموثّق',
    reviews: 'تقييمات',
    response: 'الرد',
    mandates: 'تفويضات نشطة',
    languages: 'اللغات',
    team: 'فريق',
    teamAccent: 'الدار',
    portfolio: 'المحفظة',
    portfolioAccent: 'النشطة',
    viewListing: 'عرض العقار',
    share: 'مشاركة هذا الملف',
    copied: 'تم نسخ الرابط',
    whatsapp: 'مشاركة عبر واتساب',
    license: 'الرخصة والمستوى',
    hours: 'س',
    corridor: 'المغرب والإمارات العربية المتحدة'
  }
} as const;

export function AgencyProfileView({ locale, agency }: { locale: AgencyLocale; agency: AgencyProfile }) {
  const t = COPY[locale];
  const name = loc(locale, agency.name);
  const [copied, setCopied] = useState(false);
  const numberLocale = locale === 'ar' ? 'ar-MA' : locale === 'en' ? 'en-GB' : 'fr-MA';
  const marketLabel = agency.market === 'AE'
    ? locale === 'ar' ? 'الإمارات العربية المتحدة' : locale === 'en' ? 'United Arab Emirates' : 'Émirats Arabes Unis'
    : locale === 'ar' ? 'المغرب' : locale === 'en' ? 'Morocco' : 'Maroc';

  async function copyLink() {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  function shareWhatsApp() {
    const url = window.location.href;
    const text = `${name} — Tivela\n${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  }

  return (
    <article>
      <div className="relative h-[48vh] min-h-[320px] w-full overflow-hidden">
        <Image src={agency.coverImage} alt="" fill priority className="object-cover" sizes="100vw" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/10" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1180px] px-4 pb-10 md:px-8">
          <FadeRise>
            <Link href={`/${locale}/agences`} className="text-xs font-semibold uppercase tracking-[0.16em] text-white/80">
              {t.back}
            </Link>
            <div className="mt-5 flex items-end gap-4">
              <InitialsMark initials={agencyInitials(name)} size="xl" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/75">
                  {agency.kind === 'independent' ? t.independent : t.agency} · {marketLabel}
                </p>
                <h1 className={`mt-2 font-display text-[clamp(2rem,4.6vw,3.8rem)] font-semibold tracking-tight text-white ${locale === 'ar' ? 'leading-[1.3]' : 'leading-[1.05]'}`}>
                  {name.split(' ').slice(0, -1).join(' ') || name}{' '}
                  <em className="font-editorial text-white">{name.split(' ').slice(-1)[0]}</em>
                </h1>
              </div>
            </div>
          </FadeRise>
        </div>
      </div>

      <div className="mx-auto grid max-w-[1180px] gap-10 px-4 py-12 md:px-8 lg:grid-cols-[1.4fr_0.8fr] lg:py-16">
        <div>
          <FadeRise>
            <p className="rounded-full border border-[#E4D7C3] bg-[#F6F1E8] px-4 py-2 text-xs text-ink/80">{t.showcase}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {agency.badges.map((badge) => (
                <span key={badge} className="inline-flex items-center gap-1 rounded-full bg-ink px-3 py-1 text-xs font-semibold text-white">
                  <ShieldCheck size={13} />
                  {loc(locale, BADGE_LABELS[badge])}
                </span>
              ))}
              <span className="rounded-full border border-line bg-white px-3 py-1 text-xs font-semibold">{loc(locale, TIER_LABELS[agency.tier])}</span>
              <span className="glass rounded-full px-3 py-1 text-xs font-semibold">{t.corridor}</span>
            </div>
            <p className="mt-6 text-xl leading-relaxed text-ink/90">{loc(locale, agency.tagline)}</p>
            <p className="mt-4 text-sm leading-7 text-muted">{loc(locale, agency.bio)}</p>
          </FadeRise>

          <StaggerGrid className="mt-8 grid gap-4 sm:grid-cols-2">
            <StaggerItem>
              <Stat label={t.areas} value={agency.areas.map((a) => loc(locale, a)).join(' · ')} icon={<MapPin size={14} />} />
            </StaggerItem>
            <StaggerItem>
              <Stat
                label={t.closing}
                value={
                  <>
                    <AnimatedCounter value={agency.avgClosingDays} locale={numberLocale} /> {t.days}
                  </>
                }
                icon={<Clock size={14} />}
              />
            </StaggerItem>
            <StaggerItem>
              <Stat
                label={t.rating}
                value={
                  <>
                    <AnimatedCounter value={agency.rating} decimals={1} locale={numberLocale} /> · {agency.reviewCount} {t.reviews}
                  </>
                }
                icon={<Star size={14} className="text-gold" />}
              />
            </StaggerItem>
            <StaggerItem>
              <Stat
                label={t.response}
                value={
                  <>
                    <AnimatedCounter value={agency.responseHours} locale={numberLocale} /> {t.hours}
                  </>
                }
                icon={<Clock size={14} />}
              />
            </StaggerItem>
            <StaggerItem>
              <Stat label={t.mandates} value={<AnimatedCounter value={agency.activeMandates} locale={numberLocale} />} />
            </StaggerItem>
            <StaggerItem>
              <Stat label={t.languages} value={agency.languages.map((l) => LANGUAGE_LABELS[l]).join(' · ')} />
            </StaggerItem>
          </StaggerGrid>

          <p className="mt-6 text-xs text-muted">
            {t.license} — {loc(locale, agency.licenseLabel)} · {cityLabel(agency.city, locale)}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {agency.specialties.map((s) => (
              <span key={s} className="rounded-full border border-line bg-white px-3 py-1 text-xs">
                {loc(locale, SPECIALTY_LABELS[s])}
              </span>
            ))}
          </div>

          <section className="mt-14">
            <FadeRise>
              <h2 className="font-display text-3xl font-semibold tracking-tight">
                {t.team} <em className="font-editorial text-cobalt">{t.teamAccent}</em>
              </h2>
            </FadeRise>
            <StaggerGrid className="mt-6 grid gap-3 sm:grid-cols-2">
              {agency.team.map((member) => (
                <StaggerItem key={member.initials + loc(locale, member.role)}>
                  <div className="flex items-center gap-3 rounded-[24px] border border-line bg-white p-4 shadow-card">
                    <InitialsMark initials={member.initials} tone="gold" />
                    <div>
                      <p className="text-sm font-semibold tracking-[0.14em]">{member.initials}</p>
                      <p className="text-xs text-muted">{loc(locale, member.role)}</p>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </section>

          <section className="mt-14">
            <FadeRise>
              <h2 className="font-display text-3xl font-semibold tracking-tight">
                {t.portfolio} <em className="font-editorial text-cobalt">{t.portfolioAccent}</em>
              </h2>
            </FadeRise>
            <StaggerGrid className="mt-6 grid gap-4 sm:grid-cols-2">
              {agency.portfolio.map((item) => (
                <StaggerItem key={loc(locale, item.title)}>
                  <div className="overflow-hidden rounded-[28px] border border-line bg-white shadow-card">
                    <div className="relative h-44">
                      <Image src={item.image} alt="" fill className="object-cover" sizes="(min-width: 640px) 40vw, 100vw" />
                    </div>
                    <div className="p-5">
                      <p className="text-sm font-semibold">{loc(locale, item.title)}</p>
                      <p className="mt-1 text-xs text-muted">
                        {loc(locale, item.area)} · {loc(locale, item.category)} · {item.surface}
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

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <AgencyContactPanel locale={locale} agencyName={name} agencySlug={agency.slug} />
          <div className="mt-4 rounded-[28px] border border-line bg-white p-5 shadow-card">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{t.share}</p>
            <div className="mt-3 flex flex-col gap-2">
              <MagneticButton
                type="button"
                className="!w-full !border-line bg-[#F6F1E8] !tracking-normal text-ink"
                onClick={copyLink}
              >
                <span className="inline-flex items-center gap-2">
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? t.copied : t.share}
                </span>
              </MagneticButton>
              <MagneticButton
                type="button"
                className="!w-full !border-line bg-white !tracking-normal text-ink"
                onClick={shareWhatsApp}
              >
                <span className="inline-flex items-center gap-2">
                  <Share2 size={14} />
                  {t.whatsapp}
                </span>
              </MagneticButton>
            </div>
          </div>
          <div className="mt-4">
            <MagneticLink href="/vendre-express" className="w-full bg-ink text-white">
              {locale === 'ar' ? 'بيع سريع' : locale === 'en' ? 'Sell express' : 'Vendre en express'}
            </MagneticLink>
          </div>
        </aside>
      </div>
    </article>
  );
}

function Stat({ label, value, icon }: { label: string; value: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <div className="rounded-[24px] border border-line bg-white p-5 shadow-card">
      <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
        {icon}
        {label}
      </dt>
      <dd className="mt-2 text-sm font-semibold tabular-nums">{value}</dd>
    </div>
  );
}
