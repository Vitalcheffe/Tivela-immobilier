import { Link } from '@/i18n/navigation';
import type { ZoneMedian } from '@/lib/data';
import { zoneNameOf, zonePathOf } from '@/lib/data';
import { formatNumber, formatPercent } from '@/lib/currency';
import { BudgetAcrossMarkets } from './BudgetAcrossMarkets';
import { TrueCostReceipt } from './TrueCostReceipt';
import { EvidencePanel } from './EvidencePanel';
import { RemotePurchaseJourney } from './RemotePurchaseJourney';
import { MatchExplainer } from './MatchExplainer';
import type { ArgumentLocale } from './copy';

const COPY = {
  fr: {
    eyebrow: 'MRE',
    title: 'Lire le Maroc',
    accent: 'depuis l’étranger.',
    lead: 'Budget, médiane de zone, frais officiels, puis le notaire. Aucun délai promis. Aucun acompte demandé ici.',
    zones: 'Zones marocaines publiées',
    sample: 'échantillon',
    cta: 'Chiffrer le coût réel'
  },
  en: {
    eyebrow: 'MRE',
    title: 'Read Morocco',
    accent: 'from abroad.',
    lead: 'Budget, zone median, official fees, then the notary. No promised timeline. No deposit requested here.',
    zones: 'Published Moroccan zones',
    sample: 'sample',
    cta: 'Cost the true total'
  },
  ar: {
    eyebrow: 'مغاربة العالم',
    title: 'اقرأ المغرب',
    accent: 'من الخارج.',
    lead: 'الميزانية ووسيط المنطقة والرسوم الرسمية ثم الموثق. بلا مهلة موعودة. ولا يُطلب أي عربون هنا.',
    zones: 'المناطق المغربية المنشورة',
    sample: 'العينة',
    cta: 'احسب الكلفة الحقيقية'
  }
} as const;

export function MreExperience({ locale, zones }: { locale: ArgumentLocale; zones: ZoneMedian[] }) {
  const t = COPY[locale];
  const morocco = zones.filter((zone) => zone.country === 'MA');
  return (
    <div className="bg-canvas">
      <header className="px-4 pt-8 md:px-8 md:pt-12">
        <div className="mx-auto max-w-[1180px] overflow-hidden rounded-[32px] border border-white/70 bg-white/80 px-6 py-12 shadow-glass backdrop-blur md:px-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cobalt">{t.eyebrow}</p>
          <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.2rem,5vw,4.4rem)] font-semibold tracking-tight">
            {t.title} <em className="font-editorial">{t.accent}</em>
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-muted md:text-base">{t.lead}</p>
          <Link href="/simulateur?tab=cout" className="btn-primary mt-8">{t.cta}</Link>
        </div>
      </header>
      <RemotePurchaseJourney locale={locale} />
      <BudgetAcrossMarkets locale={locale} zones={zones} />
      <TrueCostReceipt locale={locale} />
      <EvidencePanel locale={locale} zones={morocco} />
      <MatchExplainer locale={locale} zones={morocco} />
      <section className="px-4 pb-16 md:px-8">
        <div className="mx-auto max-w-[1180px]">
          <h2 className="font-display text-3xl font-semibold">{t.zones}</h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {morocco.map((zone) => (
              <Link key={zone.slug} href={zonePathOf(zone)} className="rounded-[24px] border border-line bg-white p-5 shadow-card">
                <p className="text-xs text-muted">{zone.cityLabel[locale]}</p>
                <p className="mt-1 font-semibold">{zoneNameOf(zone, locale)}</p>
                <p className="mt-3 text-sm tabular-nums">
                  {formatNumber(Math.round(zone.medianPricePerSqm), locale)} {zone.currency}/m²
                  <span className="text-muted"> · {formatPercent(zone.grossYieldPct, locale)}</span>
                </p>
                <p className="mt-1 text-xs text-muted">{t.sample} {formatNumber(zone.sampleCount, locale)}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
