'use client';

import dynamic from 'next/dynamic';
import { Price } from '@/components/ui/Price';
import type { AssistantLocale } from '../language';

const AdvisorMapSnippet = dynamic(() => import('./AdvisorMapSnippet').then((mod) => mod.AdvisorMapSnippet), {
  ssr: false,
  loading: () => <div className="mt-2 h-40 rounded-xl border border-[#E7E3DC] bg-[#FAF9F6]" />
});

const CARD = 'rounded-2xl border border-[#E7E1D8] bg-white p-3.5';
const EYEBROW = 'text-[10px] uppercase tracking-[0.16em] text-[#5C5852]';
const METRIC = 'rounded-xl bg-[#FAF9F6] px-2.5 py-2';

const COPY = {
  fr: {
    fees: 'Coût d’acquisition',
    fx: 'Change',
    live: 'Taux live',
    fallback: 'Taux de secours',
    sqm: 'Budget → m²',
    emptyMedian: 'Aucune médiane publiée pour ce côté.',
    lots: 'Lots publiés',
    emptyLots: 'Aucun lot publié pour ce programme.',
    plan: 'Échéancier publié',
    noPlan: 'Aucun échéancier publié pour ce lot.',
    visa: 'Golden Visa',
    journey: 'Parcours diaspora',
    guides: 'Guides publiés',
    map: 'Carte',
    compare: 'Comparaison de zones',
    checklist: 'Achat à distance',
    score: 'Qualification',
    handoff: 'Passer à un conseiller',
    whatsapp: 'Continuer sur WhatsApp',
    noWhatsapp: 'Le numéro WhatsApp public n’est pas configuré.',
    catalogue: 'Catalogue',
    emptyCatalogue: 'Le catalogue publié est vide. Aucun prix ni lot n’est inventé.',
    missing: 'Donnée manquante'
  },
  en: {
    fees: 'Acquisition cost',
    fx: 'FX',
    live: 'Live rate',
    fallback: 'Fallback rate',
    sqm: 'Budget → sqm',
    emptyMedian: 'No published median for this side.',
    lots: 'Published lots',
    emptyLots: 'No published lot for this programme.',
    plan: 'Published payment plan',
    noPlan: 'No payment plan published for this lot.',
    visa: 'Golden Visa',
    journey: 'Diaspora journey',
    guides: 'Published guides',
    map: 'Map',
    compare: 'Zone comparison',
    checklist: 'Remote purchase',
    score: 'Qualification',
    handoff: 'Hand off to an advisor',
    whatsapp: 'Continue on WhatsApp',
    noWhatsapp: 'The public WhatsApp number is not configured.',
    catalogue: 'Catalogue',
    emptyCatalogue: 'The published catalogue is empty. No price or lot is invented.',
    missing: 'Missing data'
  },
  ar: {
    fees: 'كلفة الاقتناء',
    fx: 'الصرف',
    live: 'سعر مباشر',
    fallback: 'سعر احتياطي',
    sqm: 'الميزانية → م²',
    emptyMedian: 'لا وسيط منشور لهذا الجانب.',
    lots: 'الوحدات المنشورة',
    emptyLots: 'لا وحدة منشورة لهذا المشروع.',
    plan: 'جدول الدفع المنشور',
    noPlan: 'لا جدول دفع منشور لهذه الوحدة.',
    visa: 'الإقامة الذهبية',
    journey: 'مسار الجالية',
    guides: 'الأدلة المنشورة',
    map: 'الخريطة',
    compare: 'مقارنة المناطق',
    checklist: 'الشراء عن بعد',
    score: 'التأهيل',
    handoff: 'الانتقال إلى مستشار',
    whatsapp: 'المتابعة عبر واتساب',
    noWhatsapp: 'رقم واتساب العام غير مضبوط.',
    catalogue: 'الكتالوج',
    emptyCatalogue: 'الكتالوج المنشور فارغ. لا يُختلق ثمن ولا وحدة.',
    missing: 'بيان ناقص'
  }
} as const;

export function FeeScheduleCard({
  output,
  locale
}: {
  output: {
    quote?: {
      price: number;
      currency: 'MAD' | 'AED';
      lines: Array<{ id: string; label: string; amount: number; source: string }>;
      totalFees: number;
      totalAcquisition: number;
      sourceNote: string;
    };
  };
  locale: AssistantLocale;
}) {
  const copy = COPY[locale];
  const quote = output.quote;
  if (!quote) return null;
  return (
    <div className={CARD}>
      <p className={EYEBROW}>{copy.fees}</p>
      <ul className="mt-2 space-y-1.5">
        {quote.lines.map((line) => (
          <li key={line.id} className="flex items-start justify-between gap-3 text-xs">
            <span>
              {line.label}
              <span className="mt-0.5 block text-[10px] text-[#8A857D]">{line.source}</span>
            </span>
            <span className="shrink-0 font-semibold tabular-nums" dir="ltr">
              <Price amount={line.amount} from={quote.currency} compact />
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm font-semibold" dir="ltr">
        <Price amount={quote.totalAcquisition} from={quote.currency} compact />
      </p>
      <p className="mt-1 text-[10px] text-[#8A857D]">{quote.sourceNote}</p>
    </div>
  );
}

export function FxCard({
  output,
  locale
}: {
  output: { rates?: Record<string, number>; live?: boolean; source?: string; updatedAt?: string };
  locale: AssistantLocale;
}) {
  const copy = COPY[locale];
  if (!output.rates) return null;
  return (
    <div className={CARD}>
      <p className={EYEBROW}>{copy.fx}</p>
      <dl className="mt-2 grid grid-cols-2 gap-1.5">
        {Object.entries(output.rates).map(([code, value]) => (
          <div key={code} className={METRIC}>
            <dt className="text-[9px] uppercase tracking-wide text-[#6B6B6B]">{code} / USD</dt>
            <dd className="mt-0.5 text-[12px] font-bold tabular-nums" dir="ltr">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-[10px] text-[#8A857D]">
        {output.live ? copy.live : copy.fallback} · {output.source} · {output.updatedAt?.slice(0, 16)}
      </p>
    </div>
  );
}

function SqmSide({
  side,
  locale
}: {
  side?: { empty?: boolean; zone?: string; city?: string; sqm?: number; medianPricePerSqm?: number; currency?: 'MAD' | 'AED'; sampleCount?: number };
  locale: AssistantLocale;
}) {
  const copy = COPY[locale];
  if (!side || side.empty) return <p className="text-xs text-[#6B6B6B]">{copy.emptyMedian}</p>;
  return (
    <div className={METRIC}>
      <p className="text-sm font-semibold">{side.zone}</p>
      <p className="text-[11px] text-[#6B6B6B]">{side.city}</p>
      <p className="mt-1 text-lg font-bold tabular-nums" dir="ltr">
        {side.sqm} m²
      </p>
      <p className="text-[10px] text-[#8A857D]" dir="ltr">
        {side.medianPricePerSqm} {side.currency}/m² · n={side.sampleCount}
      </p>
    </div>
  );
}

export function BudgetSqmCard({
  output,
  locale
}: {
  output: {
    morocco?: { empty?: boolean; zone?: string; city?: string; sqm?: number; medianPricePerSqm?: number; currency?: 'MAD' | 'AED'; sampleCount?: number };
    uae?: { empty?: boolean; zone?: string; city?: string; sqm?: number; medianPricePerSqm?: number; currency?: 'MAD' | 'AED'; sampleCount?: number };
  };
  locale: AssistantLocale;
}) {
  const copy = COPY[locale];
  return (
    <div className={CARD}>
      <p className={EYEBROW}>{copy.sqm}</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <SqmSide side={output.morocco} locale={locale} />
        <SqmSide side={output.uae} locale={locale} />
      </div>
    </div>
  );
}

export function LotsCard({
  output,
  locale
}: {
  output: {
    empty?: boolean;
    programme?: { title: string; city: string };
    lots?: Array<{ code: string; status: string; surface: number | null; price: number | null; currency: string | null; bedrooms: number | null }>;
    paymentPlan?: Array<{ label: string; pct: number; amount: number }>;
    paymentPlanMissing?: boolean;
  };
  locale: AssistantLocale;
}) {
  const copy = COPY[locale];
  return (
    <div className={CARD}>
      <p className={EYEBROW}>{copy.lots}</p>
      {output.programme ? <p className="mt-1 text-sm font-semibold">{output.programme.title}</p> : null}
      {output.empty ? (
        <p className="mt-2 text-sm">{copy.emptyLots}</p>
      ) : (
        <ul className="mt-2 space-y-1.5">
          {(output.lots ?? []).map((lot) => (
            <li key={lot.code} className="flex justify-between gap-2 text-xs">
              <span>
                {lot.code} · {lot.status}
                {lot.surface ? ` · ${lot.surface} m²` : ''}
              </span>
              <span className="font-semibold tabular-nums" dir="ltr">
                {lot.price && lot.currency ? <Price amount={lot.price} from={lot.currency as 'MAD'} compact /> : '—'}
              </span>
            </li>
          ))}
        </ul>
      )}
      <p className={`${EYEBROW} mt-3`}>{copy.plan}</p>
      {output.paymentPlanMissing || !output.paymentPlan?.length ? (
        <p className="mt-1 text-xs text-[#6B6B6B]">{copy.noPlan}</p>
      ) : (
        <ol className="mt-2 space-y-1">
          {output.paymentPlan.map((step) => (
            <li key={step.label} className="flex justify-between text-xs">
              <span>
                {step.label} · {step.pct}%
              </span>
              <span className="tabular-nums" dir="ltr">
                {step.amount.toLocaleString('fr-FR')}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export function VisaCard({
  output,
  locale
}: {
  output: { note?: string; source?: string; dated?: string; thresholdAed?: number; gapAed?: number | null; legalDisclaimer?: string };
  locale: AssistantLocale;
}) {
  const copy = COPY[locale];
  return (
    <div className={CARD}>
      <p className={EYEBROW}>{copy.visa}</p>
      <p className="mt-2 text-sm leading-relaxed">{output.note}</p>
      <p className="mt-1 text-[10px] text-[#8A857D]">
        {output.source} · {output.dated}
      </p>
      {output.gapAed != null ? (
        <p className="mt-1 text-xs tabular-nums" dir="ltr">
          {output.gapAed} AED
        </p>
      ) : null}
      <p className="mt-2 text-[10px] text-[#8A857D]">{output.legalDisclaimer}</p>
    </div>
  );
}

export function JourneyCard({
  output,
  locale
}: {
  output: { steps?: Array<{ id: string; title: string; checks: string[] }>; disclaimer?: string };
  locale: AssistantLocale;
}) {
  const copy = COPY[locale];
  return (
    <div className={CARD}>
      <p className={EYEBROW}>{copy.journey}</p>
      <ol className="mt-2 space-y-2">
        {(output.steps ?? []).map((step) => (
          <li key={step.id}>
            <p className="text-xs font-semibold">{step.title}</p>
            <ul className="mt-1 list-disc ps-4 text-[11px] text-[#6B6B6B]">
              {step.checks.map((check) => (
                <li key={check}>{check}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      <p className="mt-2 text-[10px] text-[#8A857D]">{output.disclaimer}</p>
    </div>
  );
}

export function GuidesCard({
  output,
  locale
}: {
  output: { empty?: boolean; guides?: Array<{ slug: string; title: string; dek: string; path: string; updated: string }> };
  locale: AssistantLocale;
}) {
  const copy = COPY[locale];
  if (output.empty) return <p className={CARD}>{copy.missing}</p>;
  return (
    <div className={CARD}>
      <p className={EYEBROW}>{copy.guides}</p>
      <ul className="mt-2 space-y-2">
        {(output.guides ?? []).map((guide) => (
          <li key={guide.slug}>
            <a href={guide.path} className="text-sm font-semibold underline underline-offset-4">
              {guide.title}
            </a>
            <p className="text-[11px] text-[#6B6B6B]">{guide.dek}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function MapSnippetCard({
  output,
  locale
}: {
  output: { empty?: boolean; lat?: number; lng?: number; zone?: string; city?: string };
  locale: AssistantLocale;
}) {
  const copy = COPY[locale];
  if (output.empty || output.lat == null || output.lng == null) {
    return (
      <div className={CARD}>
        <p className={EYEBROW}>{copy.map}</p>
        <p className="mt-2 text-sm">{copy.missing}</p>
      </div>
    );
  }
  return (
    <div className={CARD}>
      <p className={EYEBROW}>{copy.map}</p>
      <p className="mt-1 text-sm font-semibold">
        {output.zone} · {output.city}
      </p>
      <AdvisorMapSnippet lat={output.lat} lng={output.lng} label={`${output.zone}, ${output.city}`} />
    </div>
  );
}

export function MarketCompareCard({
  output,
  locale
}: {
  output: {
    empty?: boolean;
    left?: { zone: string; city: string; medianPricePerSqm: number; currency: string; sampleCount: number; grossYieldPct: number | null } | null;
    right?: { zone: string; city: string; medianPricePerSqm: number; currency: string; sampleCount: number; grossYieldPct: number | null } | null;
  };
  locale: AssistantLocale;
}) {
  const copy = COPY[locale];
  if (output.empty || !output.left || !output.right) {
    return (
      <div className={CARD}>
        <p className={EYEBROW}>{copy.compare}</p>
        <p className="mt-2 text-sm">{copy.missing}</p>
      </div>
    );
  }
  const rows = [output.left, output.right];
  return (
    <div className={`${CARD} overflow-x-auto`}>
      <p className={EYEBROW}>{copy.compare}</p>
      <table className="mt-2 w-full text-xs">
        <thead>
          <tr>
            {rows.map((row) => (
              <th key={row.zone} className="p-1.5 text-start">
                {row.zone}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className="border-t border-[#EDEAE3]">
            {rows.map((row) => (
              <td key={`${row.zone}-m`} className="p-1.5 tabular-nums" dir="ltr">
                {row.medianPricePerSqm} {row.currency}/m²
              </td>
            ))}
          </tr>
          <tr className="border-t border-[#EDEAE3]">
            {rows.map((row) => (
              <td key={`${row.zone}-y`} className="p-1.5">
                {row.grossYieldPct ?? '—'}% · n={row.sampleCount}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export function ChecklistCard({
  output,
  locale
}: {
  output: { items?: Array<{ step: string; label: string }>; disclaimer?: string };
  locale: AssistantLocale;
}) {
  const copy = COPY[locale];
  return (
    <div className={CARD}>
      <p className={EYEBROW}>{copy.checklist}</p>
      <ul className="mt-2 space-y-1.5 text-xs">
        {(output.items ?? []).map((item) => (
          <li key={`${item.step}-${item.label}`}>
            <span className="font-semibold">{item.step}</span> — {item.label}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[10px] text-[#8A857D]">{output.disclaimer}</p>
    </div>
  );
}

export function ScoreCard({
  output,
  locale
}: {
  output: { score?: number; band?: string; summary?: string; missing?: string[] };
  locale: AssistantLocale;
}) {
  const copy = COPY[locale];
  return (
    <div className={CARD}>
      <p className={EYEBROW}>{copy.score}</p>
      <p className="mt-1 text-sm font-semibold tabular-nums">
        {output.score ?? '—'} · {output.band ?? '—'}
      </p>
      <p className="mt-1 text-xs text-[#6B6B6B]">{output.summary}</p>
      {output.missing?.length ? <p className="mt-1 text-[11px] text-[#8A857D]">{output.missing.join(', ')}</p> : null}
    </div>
  );
}

export function HandoffCard({
  output,
  locale
}: {
  output: { whatsappUrl?: string | null; consent?: string };
  locale: AssistantLocale;
}) {
  const copy = COPY[locale];
  return (
    <div className={CARD}>
      <p className={EYEBROW}>{copy.handoff}</p>
      {output.whatsappUrl ? (
        <a
          href={output.whatsappUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-flex min-h-11 items-center rounded-full bg-[#111111] px-4 text-sm font-semibold text-white"
        >
          {copy.whatsapp}
        </a>
      ) : (
        <p className="mt-2 text-sm">{copy.noWhatsapp}</p>
      )}
      <p className="mt-2 text-[10px] text-[#8A857D]">{output.consent}</p>
    </div>
  );
}

export function CatalogueStatusCard({
  output,
  locale
}: {
  output: { empty?: boolean; listings?: number; programmes?: number };
  locale: AssistantLocale;
}) {
  const copy = COPY[locale];
  return (
    <div className={CARD}>
      <p className={EYEBROW}>{copy.catalogue}</p>
      <p className="mt-2 text-sm">{output.empty ? copy.emptyCatalogue : `${output.listings ?? 0} · ${output.programmes ?? 0}`}</p>
    </div>
  );
}
