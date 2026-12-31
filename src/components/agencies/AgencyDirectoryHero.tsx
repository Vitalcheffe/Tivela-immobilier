'use client';

import Image from 'next/image';
import { IVORY_BLUR } from '@/lib/blur';
import { AnimatedCounter, FadeRise } from '@/components/motion';
import { MagneticLink } from '@/components/agencies/MagneticLink';
import type { AgencyLocale } from '@/components/agencies/agency-locale';

const COPY = {
  fr: {
    pill: 'Partenaires vérifiés',
    before: 'Des maisons de confiance, du Maroc aux',
    accent: 'Émirats Arabes Unis',
    after: '',
    subtitle:
      'Agences vérifiées publiées pour le Maroc et les Émirats Arabes Unis.',
    sell: 'Vendre en 30 secondes',
    profiles: 'Agences',
    closing: 'Closing moyen',
    days: 'j',
    markets: 'Marchés couverts',
    morocco: 'Maroc',
    uae: 'EAU'
  },
  en: {
    pill: 'Verified partners',
    before: 'Trusted houses, from Morocco to the',
    accent: 'United Arab Emirates',
    after: '',
    subtitle:
      'Verified agencies published for Morocco and the United Arab Emirates.',
    sell: 'Sell in 30 seconds',
    profiles: 'Agencies',
    closing: 'Average close',
    days: 'd',
    markets: 'Markets covered',
    morocco: 'Morocco',
    uae: 'UAE'
  },
  ar: {
    pill: 'شركاء موثّقون',
    before: 'دور موثوقة، من المغرب إلى',
    accent: 'الإمارات العربية المتحدة',
    after: '',
    subtitle:
      'وكالات موثّقة منشورة للمغرب والإمارات العربية المتحدة.',
    sell: 'بيع سريع في 30 ثانية',
    profiles: 'وكالات',
    closing: 'متوسط الإغلاق',
    days: 'ي',
    markets: 'الأسواق المغطاة',
    morocco: 'المغرب',
    uae: 'الإمارات'
  }
} as const;

export function AgencyDirectoryHero({
  locale,
  profileCount
}: {
  locale: AgencyLocale;
  profileCount: number;
}) {
  const t = COPY[locale];
  const numberLocale = locale === 'ar' ? 'ar-MA' : locale === 'en' ? 'en-GB' : 'fr-MA';

  return (
    <header className="px-4 pt-4 md:px-8">
      <FadeRise>
        <div className="mx-auto grid max-w-[1180px] overflow-hidden rounded-[32px] border border-[#E7E3DC] bg-white shadow-card lg:grid-cols-[1.15fr_0.85fr]">
          <div className="px-6 py-10 md:px-12 md:py-14">
            <span className="pill-lilac">{t.pill}</span>
            <h1 className={`mt-5 max-w-4xl font-display text-[clamp(2.2rem,5vw,4.2rem)] font-semibold tracking-tight ${locale === 'ar' ? 'leading-[1.35]' : 'leading-[1.05]'}`}>
              {t.before}{' '}
              <em className="font-editorial">{t.accent}</em>
              {t.after ? ` ${t.after}` : null}
            </h1>
            <p className="mt-5 max-w-2xl text-[15px] leading-7 text-muted">{t.subtitle}</p>

            <div className="mt-8 flex flex-wrap gap-3">
              {profileCount > 0 ? (
              <span className="glass inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-semibold">
                <AnimatedCounter value={profileCount} locale={numberLocale} />
                <span className="font-medium text-muted">{t.profiles}</span>
              </span>
              ) : null}
              <span className="glass inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-semibold">
                {t.morocco}
                <span className="text-muted">·</span>
                {t.uae}
              </span>
            </div>

            <div className="mt-8">
              <MagneticLink href={profileCount > 0 ? '/vendre-express' : '/pour-agences'} className="bg-ink text-white shadow-[0_10px_30px_-12px_rgba(18,18,22,0.55)] hover:bg-black">
                {profileCount > 0 ? t.sell : locale === 'en' ? 'Join the network' : locale === 'ar' ? 'انضم إلى الشبكة' : 'Rejoindre le réseau'}
              </MagneticLink>
            </div>
          </div>
          <div className="relative min-h-[240px] self-stretch overflow-hidden lg:min-h-[420px]">
            <Image src="/media/editorial/riad-pool.webp" alt="" fill sizes="(max-width: 1024px) 100vw, 50vw" placeholder="blur" blurDataURL={IVORY_BLUR} className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent" />
            <span className="glass absolute bottom-4 start-4 rounded-full px-3 py-1 text-[11px] font-semibold">{t.morocco}</span>
            <span className="glass absolute end-4 top-4 rounded-full px-3 py-1 text-[11px] font-semibold">{t.uae}</span>
          </div>
        </div>
      </FadeRise>
    </header>
  );
}
