'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, Copy, Landmark, MapPin, ShieldCheck, Users } from 'lucide-react';
import type { PublicAgency } from '@/lib/types';
import { AgencyClaimCard } from '@/components/agencies/AgencyClaimCard';
import { AgencyContactPanel } from '@/components/agencies/AgencyContactPanel';
import { AgencyConversionCorridor } from '@/components/agencies/AgencyConversionCorridor';
import { InitialsMark } from '@/components/agencies/InitialsMark';
import { CORRIDOR_TERRITORIES } from '@/components/agencies/agency-dossier';
import {
  countryLabel,
  intlTagOf,
  loc,
  planTierLabel,
  type AgencyLocale
} from '@/components/agencies/agency-locale';
import { FadeRise, StaggerGrid, StaggerItem } from '@/components/motion';

const COPY = {
  fr: {
    back: 'Annuaire des agences',
    verified: 'Agence vérifiée',
    realFields: 'Champs vérifiés en base — aucune métrique déclarée tant qu’elle n’est pas mesurée.',
    territories: 'Territoires actifs',
    corridor: 'Corridor Maroc ↔ Émirats',
    morocco: 'Maroc',
    uae: 'Émirats Arabes Unis',
    seats: 'Sièges équipe',
    seatsHint: 'Capacité multi-sièges du plan souscrit (champ réel du compte).',
    license: 'Licence',
    licenseMissing: 'Licence non publiée sur le dossier public',
    tier: 'Palier d’abonnement',
    share: 'Copier le lien du dossier',
    copied: 'Lien copié',
    deployTitle: 'Ce que Tivela',
    deployAccent: 'déploie',
    deployLead:
      'Mandats, visites et signatures avancent dans un workspace partagé : dossier vendeur structuré, mises en relation contrôlées, conciergerie du premier contact à la signature.',
    deploy1: 'Mandat structuré et suivi de dossier côté vendeur',
    deploy2: 'Mises en relation contrôlées, coordonnées masquées jusqu’à votre choix',
    deploy3: 'Corridor Casablanca ↔ Dubaï pour les acquéreurs internationaux',
    pitch: 'Confier un bien à cette maison',
    pitchAccent: 'sans diluer le mandat.'
  },
  en: {
    back: 'Agency directory',
    verified: 'Verified agency',
    realFields: 'Verified database fields — no declared metric until it is actually measured.',
    territories: 'Active territories',
    corridor: 'Morocco ↔ UAE corridor',
    morocco: 'Morocco',
    uae: 'United Arab Emirates',
    seats: 'Team seats',
    seatsHint: 'Multi-seat capacity of the subscribed plan (real account field).',
    license: 'Licence',
    licenseMissing: 'Licence not published on the public dossier',
    tier: 'Subscription tier',
    share: 'Copy the dossier link',
    copied: 'Link copied',
    deployTitle: 'What Tivela',
    deployAccent: 'deploys',
    deployLead:
      'Mandates, viewings and signatures move through a shared workspace: structured seller file, controlled introductions, concierge from first contact to signing.',
    deploy1: 'Structured mandate and seller-side file tracking',
    deploy2: 'Controlled introductions, details hidden until you choose',
    deploy3: 'Casablanca ↔ Dubai corridor for international buyers',
    pitch: 'Entrust a home to this house',
    pitchAccent: 'without diluting the mandate.'
  },
  ar: {
    back: 'دليل الوكالات',
    verified: 'وكالة موثّقة',
    realFields: 'حقول موثّقة في قاعدة البيانات — لا مؤشر معلن قبل قياسه فعلاً.',
    territories: 'المناطق النشطة',
    corridor: 'ممر المغرب ↔ الإمارات',
    morocco: 'المغرب',
    uae: 'الإمارات العربية المتحدة',
    seats: 'مقاعد الفريق',
    seatsHint: 'سعة المقاعد في الخطة المشتركة (حقل حقيقي في الحساب).',
    license: 'الرخصة',
    licenseMissing: 'الرخصة غير منشورة في الملف العام',
    tier: 'مستوى الاشتراك',
    share: 'نسخ رابط الملف',
    copied: 'تم نسخ الرابط',
    deployTitle: 'ما تنشره',
    deployAccent: 'تيڤيلا',
    deployLead:
      'تتقدم التفويضات والزيارات والتوقيعات في مساحة عمل مشتركة: ملف بائع منظّم، وتواصل محدود، وكونسيرج من أول اتصال إلى التوقيع.',
    deploy1: 'تفويض منظّم وتتبع للملف لدى البائع',
    deploy2: 'تواصل محدود، وبيانات مخفية إلى أن تختار',
    deploy3: 'ممر الدار البيضاء ↔ دبي للمشترين الدوليين',
    pitch: 'عهد بعقار إلى هذه الدار',
    pitchAccent: 'دون تشتيت التفويض.'
  }
} as const;

export function AgencyProfileView({ locale, agency }: { locale: AgencyLocale; agency: PublicAgency }) {
  const t = COPY[locale];
  const [copied, setCopied] = useState(false);
  const marketLabel = countryLabel(agency.country, locale);
  const listSep = locale === 'ar' ? '، ' : ' · ';
  const commaSep = locale === 'ar' ? '، ' : ', ';
  const numberTag = intlTagOf(locale);
  const tier = planTierLabel(agency.plan_tier);
  const nameParts = agency.name.split(' ').filter(Boolean);
  const lead = nameParts.slice(0, -1).join(' ') || agency.name;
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
        <div className="mx-auto max-w-[1180px] px-4 py-10 md:px-8 lg:py-14">
          <FadeRise>
            <Link href={`/${locale}/agences`} className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">
              {t.back}
            </Link>
            <div className="mt-6 flex items-start gap-4">
              <InitialsMark initials={agency.name.slice(0, 2).toUpperCase()} size="xl" />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E7E3DC] bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em]">
                    <ShieldCheck size={13} />
                    {t.verified}
                  </span>
                  {tier ? (
                    <span className="rounded-full border border-[#E7E3DC] bg-white px-3 py-1 text-[11px] font-semibold">
                      {t.tier} · {tier}
                    </span>
                  ) : null}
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
                <p className="mt-3 flex items-center gap-1.5 text-sm text-[#5C5852]">
                  <MapPin size={14} />
                  {agency.city} · {marketLabel}
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-[#5C5852]">{t.realFields}</p>

            <dl className="mt-8 grid gap-3 sm:grid-cols-3">
              <IdentityChip
                icon={<MapPin size={14} />}
                label={t.territories}
                value={`${agency.city} · ${marketLabel}`}
              />
              <IdentityChip
                icon={<Users size={14} />}
                label={t.seats}
                value={agency.max_seats ? new Intl.NumberFormat(numberTag).format(agency.max_seats) : '—'}
                hint={t.seatsHint}
              />
              <IdentityChip
                icon={<Landmark size={14} />}
                label={t.license}
                value={agency.license_number ?? t.licenseMissing}
              />
            </dl>

            <div className="mt-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{t.corridor}</p>
              <p className="mt-2 text-sm leading-7 text-[#5C5852]">
                {t.morocco} — {CORRIDOR_TERRITORIES.morocco.map((item) => loc(locale, item)).join(commaSep)}
                <span className="mx-2 text-[#E7E3DC]">|</span>
                {t.uae} — {CORRIDOR_TERRITORIES.uae.map((item) => loc(locale, item)).join(commaSep)}
              </p>
            </div>
          </FadeRise>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1180px] gap-10 px-4 py-12 md:px-8 lg:grid-cols-[1.35fr_0.85fr] lg:py-16">
        <div>
          <section>
            <FadeRise>
              <h2 className="font-display text-3xl font-semibold tracking-tight">
                {t.deployTitle} <em className="font-editorial">{t.deployAccent}</em>
              </h2>
            </FadeRise>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-[#5C5852]">{t.deployLead}</p>
            <StaggerGrid className="mt-6 grid gap-3 sm:grid-cols-3">
              {[t.deploy1, t.deploy2, t.deploy3].map((item) => (
                <StaggerItem key={item} className="h-full">
                  <div className="flex h-full items-start gap-3 rounded-[24px] border border-[#E7E3DC] bg-white p-4">
                    <Check size={15} className="mt-0.5 shrink-0 text-[#1F7A4D]" />
                    <p className="text-sm leading-6">{item}</p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </section>

          <section className="mt-14">
            <FadeRise>
              <h2 className="font-display text-3xl font-semibold tracking-tight">
                {t.pitch} <em className="font-editorial">{t.pitchAccent}</em>
              </h2>
            </FadeRise>
            <p className="mt-4 text-sm leading-7 text-[#5C5852]">
              {CORRIDOR_TERRITORIES.morocco.map((item) => loc(locale, item)).join(listSep)}
              <span className="mx-2 text-[#E7E3DC]">|</span>
              {CORRIDOR_TERRITORIES.uae.map((item) => loc(locale, item)).join(listSep)}
            </p>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
          <AgencyConversionCorridor locale={locale} agencyName={agency.name} agencySlug={agency.slug} />
          <AgencyContactPanel locale={locale} agencyName={agency.name} agencySlug={agency.slug} defaultIntent="contact" />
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
