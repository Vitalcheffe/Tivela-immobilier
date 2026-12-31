'use client';

import { useMemo, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { checkGoldenVisa, checkPropertyResidence, GOLDEN_VISA_THRESHOLD_AED } from './golden-visa';

type Locale = 'fr' | 'en' | 'ar';

const COPY = {
  fr: {
    title: 'Vérifier l’éligibilité',
    value: 'Valeur totale des biens (AED)',
    offPlan: 'Achat sur plan',
    approved: 'Promoteur agréé par l’autorité locale',
    mortgaged: 'Bien financé',
    bank: 'Prêt d’une banque locale agréée',
    insurance: 'Assurance santé valable',
    check: 'Golden Visa 10 ans',
    residence: 'Résidence propriétaire (GDRFA)',
    freehold: 'Pleine propriété freehold à Dubaï',
    habitable: 'Bien construit et habitable',
    income: 'Revenu mensuel (AED)',
    solvent: 'Solvabilité démontrée',
    eligible: 'Les conditions cochées correspondent aux textes publiés. L’autorité décide.',
    gap: 'Écart au seuil',
    programmes: 'Programmes publiés au seuil',
    empty: 'Aucun programme publié n’atteint aujourd’hui 2 000 000 AED. L’état vide est volontaire.',
    source: 'Source ICP'
  },
  en: {
    title: 'Check eligibility',
    value: 'Total property value (AED)',
    offPlan: 'Off-plan purchase',
    approved: 'Developer approved by the local authority',
    mortgaged: 'Financed purchase',
    bank: 'Loan from an approved local bank',
    insurance: 'Valid health insurance',
    check: '10-year Golden Visa',
    residence: 'Property-owner residence (GDRFA)',
    freehold: 'Dubai freehold ownership',
    habitable: 'Built and habitable home',
    income: 'Monthly income (AED)',
    solvent: 'Proven solvency',
    eligible: 'Ticked conditions match the published texts. The authority decides.',
    gap: 'Gap to threshold',
    programmes: 'Published programmes at the threshold',
    empty: 'No published programme currently reaches AED 2,000,000. The empty state is intentional.',
    source: 'ICP source'
  },
  ar: {
    title: 'تحقق من الأهلية',
    value: 'القيمة الإجمالية للعقارات (درهم)',
    offPlan: 'شراء على الخارطة',
    approved: 'مطوّر معتمد من الجهة المحلية',
    mortgaged: 'شراء ممول',
    bank: 'قرض من مصرف محلي معتمد',
    insurance: 'تأمين صحي ساري',
    check: 'الإقامة الذهبية 10 سنوات',
    residence: 'إقامة مالك عقار (GDRFA)',
    freehold: 'تملك حر في دبي',
    habitable: 'عقار مكتمل وصالح للسكن',
    income: 'الدخل الشهري (درهم)',
    solvent: 'ملاءة مثبتة',
    eligible: 'الشروط المحددة تطابق النصوص المنشورة. القرار للجهة المختصة.',
    gap: 'الفارق عن العتبة',
    programmes: 'برامج منشورة عند العتبة',
    empty: 'لا برنامج منشور يبلغ اليوم 2 000 000 درهم. الحالة الفارغة مقصودة.',
    source: 'مصدر ICP'
  }
} as const;

export function GoldenVisaChecker({
  locale,
  programmes
}: {
  locale: Locale;
  programmes: { slug: string; title: string; priceFromAed: number | null }[];
}) {
  const copy = COPY[locale];
  const [totalValueAed, setTotalValueAed] = useState(GOLDEN_VISA_THRESHOLD_AED);
  const [offPlan, setOffPlan] = useState(false);
  const [approvedDeveloper, setApprovedDeveloper] = useState(true);
  const [mortgaged, setMortgaged] = useState(false);
  const [localBank, setLocalBank] = useState(true);
  const [healthInsurance, setHealthInsurance] = useState(true);
  const [ownsDubaiFreehold, setOwnsDubaiFreehold] = useState(true);
  const [constructedHabitable, setConstructedHabitable] = useState(true);
  const [monthlyIncomeAed, setMonthlyIncomeAed] = useState(10_000);
  const [solvent, setSolvent] = useState(false);

  const golden = useMemo(
    () =>
      checkGoldenVisa({
        totalValueAed,
        offPlan,
        approvedDeveloper,
        mortgaged,
        localBank,
        healthInsurance,
        jointShareAed: null
      }),
    [totalValueAed, offPlan, approvedDeveloper, mortgaged, localBank, healthInsurance]
  );
  const residence = useMemo(
    () => checkPropertyResidence({ ownsDubaiFreehold, constructedHabitable, monthlyIncomeAed, solvent }),
    [ownsDubaiFreehold, constructedHabitable, monthlyIncomeAed, solvent]
  );

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <form className="grid gap-3 rounded-[28px] border border-[#E7E3DC] bg-white p-5 md:p-7" onSubmit={(event) => event.preventDefault()}>
        <h2 className="font-display text-2xl font-semibold">{copy.title}</h2>
        <label className="text-sm">
          <span className="text-[#5C5852]">{copy.value}</span>
          <input type="number" value={totalValueAed} onChange={(event) => setTotalValueAed(Number(event.target.value))} className="mt-1 w-full rounded-full border border-[#E7E3DC] px-4 py-2.5" />
        </label>
        <Check label={copy.offPlan} checked={offPlan} onChange={setOffPlan} />
        <Check label={copy.approved} checked={approvedDeveloper} onChange={setApprovedDeveloper} />
        <Check label={copy.mortgaged} checked={mortgaged} onChange={setMortgaged} />
        <Check label={copy.bank} checked={localBank} onChange={setLocalBank} />
        <Check label={copy.insurance} checked={healthInsurance} onChange={setHealthInsurance} />
        <p className="text-sm font-semibold">{copy.check} · {golden.eligible ? 'OK' : '—'}</p>
        <p className="text-sm text-[#5C5852]">{copy.gap} : {Math.round(golden.gapAed).toLocaleString()} AED</p>
        <hr className="border-[#E7E3DC]" />
        <p className="text-sm font-semibold">{copy.residence}</p>
        <Check label={copy.freehold} checked={ownsDubaiFreehold} onChange={setOwnsDubaiFreehold} />
        <Check label={copy.habitable} checked={constructedHabitable} onChange={setConstructedHabitable} />
        <label className="text-sm">
          <span className="text-[#5C5852]">{copy.income}</span>
          <input type="number" value={monthlyIncomeAed} onChange={(event) => setMonthlyIncomeAed(Number(event.target.value))} className="mt-1 w-full rounded-full border border-[#E7E3DC] px-4 py-2.5" />
        </label>
        <Check label={copy.solvent} checked={solvent} onChange={setSolvent} />
        <p className="text-sm">{residence.eligible ? copy.eligible : copy.eligible}</p>
        <p className="text-xs text-[#5C5852]">{golden.source}</p>
      </form>
      <aside className="rounded-[28px] border border-[#E7E3DC] bg-white p-5 md:p-7">
        <h2 className="font-display text-2xl font-semibold">{copy.programmes}</h2>
        {programmes.length === 0 ? (
          <p className="mt-4 text-sm text-[#5C5852]">{copy.empty}</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {programmes.map((programme) => (
              <li key={programme.slug}>
                <Link href={`/programmes/${programme.slug}`} className="font-semibold underline">
                  {programme.title}
                </Link>
                <span className="ms-2 text-sm text-[#5C5852]">{programme.priceFromAed?.toLocaleString()} AED</span>
              </li>
            ))}
          </ul>
        )}
      </aside>
    </div>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  // Case à cocher native agrandie : cible tactile 44px, visuellement discrète.
  return (
    <label className="flex min-h-11 items-center gap-3 py-1 text-sm">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="h-5 w-5 shrink-0 accent-[#111111]"
      />
      {label}
    </label>
  );
}
