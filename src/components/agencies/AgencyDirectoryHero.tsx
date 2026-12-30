'use client';

import { AnimatedCounter, FadeRise } from '@/components/motion';
import { MagneticLink } from '@/components/agencies/MagneticLink';
import type { AgencyLocale } from '@/components/agencies/agency-locale';
import { intlTagOf } from '@/components/agencies/agency-locale';

const COPY = {
  fr: {
    pill: 'Réseau vérifié · ouverture par invitation',
    before: 'Des maisons de confiance, du Maroc aux',
    accent: 'Émirats Arabes Unis',
    after: '',
    subtitle:
      'L’annuaire n’affiche que des agences vérifiées : licence contrôlée, mandats réels, délais mesurés en exploitation. Aucun profil, aucune note, aucun mandat n’est publié avant vérification.',
    sell: 'Vendre en 30 secondes',
    profiles: 'Agences vérifiées en exploitation',
    markets: 'Marchés couverts',
    morocco: 'Maroc',
    uae: 'EAU'
  },
  en: {
    pill: 'Verified network · invite-only opening',
    before: 'Trusted houses, from Morocco to the',
    accent: 'United Arab Emirates',
    after: '',
    subtitle:
      'The directory only lists verified agencies: checked licence, real mandates, response times measured in operation. No profile, rating or mandate is published before verification.',
    sell: 'Sell in 30 seconds',
    profiles: 'Agencies verified in operation',
    markets: 'Markets covered',
    morocco: 'Morocco',
    uae: 'UAE'
  },
  ar: {
    pill: 'شبكة موثّقة · افتتاح بالدعوة',
    before: 'دور موثوقة، من المغرب إلى',
    accent: 'الإمارات العربية المتحدة',
    after: '',
    subtitle:
      'لا يعرض الدليل إلا وكالات موثّقة: رخصة مراقبة وتفويضات حقيقية وآجال مقيسة في التشغيل. لا يُنشر أي ملف أو تقييم أو تفويض قبل التحقق.',
    sell: 'بيع سريع في 30 ثانية',
    profiles: 'وكالات موثّقة في التشغيل',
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
  /** Nombre réel d'agences vérifiées (getAgencies), 0 aujourd'hui. */
  profileCount: number;
}) {
  const t = COPY[locale];
  const numberLocale = intlTagOf(locale);

  return (
    <header className="px-4 pt-4 md:px-8">
      <FadeRise>
        <div className="mx-auto grid max-w-[1180px] overflow-hidden rounded-[32px] border border-white/70 bg-[linear-gradient(160deg,#f7f4ee_0%,#ffffff_42%,#eef2ff_100%)] shadow-card lg:grid-cols-[1.15fr_0.85fr]">
          <div className="px-6 py-10 md:px-12 md:py-14">
            <span className="pill-lilac">{t.pill}</span>
            <h1 className={`mt-5 max-w-4xl font-display text-[clamp(2.2rem,5vw,4.2rem)] font-semibold tracking-tight ${locale === 'ar' ? 'leading-[1.35]' : 'leading-[1.05]'}`}>
              {t.before}{' '}
              <em className="font-editorial text-cobalt">{t.accent}</em>
              {t.after ? ` ${t.after}` : null}
            </h1>
            <p className="mt-5 max-w-2xl text-[15px] leading-7 text-muted">{t.subtitle}</p>

            <div className="mt-8 flex flex-wrap gap-3">
              <span className="glass inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-semibold">
                <AnimatedCounter value={profileCount} locale={numberLocale} />
                <span className="font-medium text-muted">{t.profiles}</span>
              </span>
              <span className="glass inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-semibold">
                {t.markets}
                <span className="text-muted">·</span>
                {t.morocco}
                <span className="text-muted">·</span>
                {t.uae}
              </span>
            </div>

            <div className="mt-8">
              <MagneticLink href="/vendre-express" className="bg-ink text-white shadow-[0_10px_30px_-12px_rgba(18,18,22,0.55)] hover:bg-black">
                {t.sell}
              </MagneticLink>
            </div>
          </div>
          <div className="relative min-h-[240px] self-stretch overflow-hidden lg:min-h-[420px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/media/editorial/riad-pool.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent" />
            <span className="glass absolute bottom-4 start-4 rounded-full px-3 py-1 text-[11px] font-semibold">{t.morocco}</span>
            <span className="glass absolute end-4 top-4 rounded-full px-3 py-1 text-[11px] font-semibold">{t.uae}</span>
          </div>
        </div>
      </FadeRise>
    </header>
  );
}
