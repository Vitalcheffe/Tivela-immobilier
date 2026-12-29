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
    portfolio: 'Portefeuille actif',
    viewListing: 'Voir le bien',
    share: 'Partager ce profil',
    copied: 'Lien copié',
    whatsapp: 'Partager sur WhatsApp',
    license: 'Licence & palier',
    hours: 'h'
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
    team: 'Team',
    portfolio: 'Active portfolio',
    viewListing: 'View the property',
    share: 'Share this profile',
    copied: 'Link copied',
    whatsapp: 'Share on WhatsApp',
    license: 'Licence & tier',
    hours: 'h'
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
    team: 'الفريق',
    portfolio: 'المحفظة النشطة',
    viewListing: 'عرض العقار',
    share: 'مشاركة هذا الملف',
    copied: 'تم نسخ الرابط',
    whatsapp: 'مشاركة عبر واتساب',
    license: 'الرخصة والمستوى',
    hours: 'س'
  }
} as const;

export function AgencyProfileView({ locale, agency }: { locale: AgencyLocale; agency: AgencyProfile }) {
  const t = COPY[locale];
  const name = loc(locale, agency.name);
  const [copied, setCopied] = useState(false);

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
      <div className="relative h-[42vh] min-h-[280px] w-full">
        <Image src={agency.coverImage} alt="" fill priority className="object-cover" sizes="100vw" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/10" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-site px-4 pb-8 md:px-6">
          <Link href={`/${locale}/agences`} className="text-xs font-semibold uppercase tracking-[0.16em] text-white/80">
            {t.back}
          </Link>
          <div className="mt-4 flex items-end gap-4">
            <InitialsMark initials={agencyInitials(name)} size="xl" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/75">
                {agency.kind === 'independent' ? t.independent : t.agency}
              </p>
              <h1 className="mt-1 text-3xl font-semibold tracking-tight text-white md:text-5xl">{name}</h1>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-site gap-10 px-4 py-10 md:px-6 lg:grid-cols-[1.4fr_0.8fr]">
        <div>
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-950">{t.showcase}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {agency.badges.map((badge) => (
              <span key={badge} className="inline-flex items-center gap-1 rounded-full bg-ink px-3 py-1 text-xs font-semibold text-white">
                <ShieldCheck size={13} />
                {loc(locale, BADGE_LABELS[badge])}
              </span>
            ))}
            <span className="rounded-full bg-surface px-3 py-1 text-xs font-semibold">{loc(locale, TIER_LABELS[agency.tier])}</span>
          </div>
          <p className="mt-5 text-lg leading-relaxed text-ink/85">{loc(locale, agency.tagline)}</p>
          <p className="mt-4 text-sm leading-relaxed text-muted">{loc(locale, agency.bio)}</p>

          <dl className="mt-8 grid gap-4 sm:grid-cols-2">
            <Stat label={t.areas} value={agency.areas.map((a) => loc(locale, a)).join(' · ')} icon={<MapPin size={14} />} />
            <Stat label={t.closing} value={`${agency.avgClosingDays} ${t.days}`} icon={<Clock size={14} />} />
            <Stat
              label={t.rating}
              value={`${agency.rating.toFixed(1)} · ${agency.reviewCount} ${t.reviews}`}
              icon={<Star size={14} className="text-gold" />}
            />
            <Stat label={t.response} value={`${agency.responseHours} ${t.hours}`} icon={<Clock size={14} />} />
            <Stat label={t.mandates} value={String(agency.activeMandates)} />
            <Stat label={t.languages} value={agency.languages.map((l) => LANGUAGE_LABELS[l]).join(' · ')} />
          </dl>

          <p className="mt-6 text-xs text-muted">
            {t.license} — {loc(locale, agency.licenseLabel)} · {cityLabel(agency.city, locale)}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {agency.specialties.map((s) => (
              <span key={s} className="rounded-full border border-line px-3 py-1 text-xs">
                {loc(locale, SPECIALTY_LABELS[s])}
              </span>
            ))}
          </div>

          <section className="mt-12">
            <h2 className="text-2xl font-semibold tracking-tight">{t.team}</h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {agency.team.map((member) => (
                <li key={member.initials + loc(locale, member.role)} className="flex items-center gap-3 rounded-card border border-line p-4">
                  <InitialsMark initials={member.initials} tone="gold" />
                  <div>
                    <p className="text-sm font-semibold tracking-[0.14em]">{member.initials}</p>
                    <p className="text-xs text-muted">{loc(locale, member.role)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-12">
            <h2 className="text-2xl font-semibold tracking-tight">{t.portfolio}</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {agency.portfolio.map((item) => (
                <div key={loc(locale, item.title)} className="overflow-hidden rounded-card border border-line">
                  <div className="relative h-40">
                    <Image src={item.image} alt="" fill className="object-cover" sizes="(min-width: 640px) 40vw, 100vw" />
                  </div>
                  <div className="p-4">
                    <p className="text-sm font-semibold">{loc(locale, item.title)}</p>
                    <p className="mt-1 text-xs text-muted">
                      {loc(locale, item.area)} · {loc(locale, item.category)} · {item.surface}
                    </p>
                    {item.collectionSlug ? (
                      <Link href={`/${locale}/collection/${item.collectionSlug}`} className="mt-3 inline-block text-xs font-semibold">
                        {t.viewListing}
                      </Link>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <AgencyContactPanel locale={locale} agencyName={name} agencySlug={agency.slug} />
          <div className="mt-4 rounded-card border border-line p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{t.share}</p>
            <div className="mt-3 flex flex-col gap-2">
              <button type="button" onClick={copyLink} className="btn-secondary w-full">
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? t.copied : t.share}
              </button>
              <button type="button" onClick={shareWhatsApp} className="btn-secondary w-full">
                <Share2 size={14} />
                {t.whatsapp}
              </button>
            </div>
          </div>
        </aside>
      </div>
    </article>
  );
}

function Stat({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <div className="rounded-card border border-line p-4">
      <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
        {icon}
        {label}
      </dt>
      <dd className="mt-2 text-sm font-semibold">{value}</dd>
    </div>
  );
}
