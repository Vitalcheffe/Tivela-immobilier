'use client';

import { useMemo, useState } from 'react';
import { EMIRATES, FEE_SOURCES, publishedTransferRate, type EmirateId } from '@/lib/fees/acquisition';
import type { ZoneMedian } from '@/lib/data';
import { convert, formatNumber } from '@/lib/currency';
import { useCurrency } from '@/components/providers/CurrencyProvider';

type Locale = 'fr' | 'en' | 'ar';

function monthlyPayment(principal: number, annualRate: number, years: number): number {
  if (principal <= 0 || years <= 0) return 0;
  const monthly = annualRate / 100 / 12;
  const n = years * 12;
  if (monthly === 0) return principal / n;
  return (principal * monthly) / (1 - (1 + monthly) ** -n);
}

export function TrueCostCompare({ locale, zones }: { locale: Locale; zones: ZoneMedian[] }) {
  const { rates } = useCurrency();
  const maZone = zones.find((zone) => zone.country === 'MA');
  const [priceMa, setPriceMa] = useState(maZone ? Math.round(maZone.medianPricePerSqm * 120) : 2_500_000);
  const [registration, setRegistration] = useState(4);
  const [landRegistry, setLandRegistry] = useState(1.5);
  const [notary, setNotary] = useState(1);
  const [agencyMa, setAgencyMa] = useState(2.5);
  const [emirate, setEmirate] = useState<EmirateId>('dubai');
  const aeZone = zones.find((zone) => zone.city === emirate) ?? zones.find((zone) => zone.country === 'AE');
  const [priceAe, setPriceAe] = useState(aeZone ? Math.round(aeZone.medianPricePerSqm * 100) : 1_800_000);
  const published = publishedTransferRate(emirate);
  const [transfer, setTransfer] = useState(published ?? 0);
  const [agencyAe, setAgencyAe] = useState(2);
  const [downPct, setDownPct] = useState(20);
  const [ratePct, setRatePct] = useState(4.5);
  const [years, setYears] = useState(20);
  const [rentMa, setRentMa] = useState(12_000);
  const [rentAe, setRentAe] = useState(9_000);
  const [chargesMa, setChargesMa] = useState(8);
  const [chargesAe, setChargesAe] = useState(8);
  const [taxMa, setTaxMa] = useState(0);
  const [serviceAe, setServiceAe] = useState(0);

  const result = useMemo(() => {
    const feesMa = priceMa * ((registration + landRegistry + notary + agencyMa) / 100) + 100;
    const feesAe = priceAe * ((transfer + agencyAe) / 100) + (emirate === 'dubai' ? 250 : 0);
    const loanMa = priceMa * (1 - downPct / 100);
    const loanAe = priceAe * (1 - downPct / 100);
    const payMa = monthlyPayment(loanMa, ratePct, years);
    const payAe = monthlyPayment(loanAe, ratePct, years);
    const netMa = priceMa + feesMa > 0 ? ((rentMa * 12 * (1 - chargesMa / 100) - taxMa) / (priceMa + feesMa)) * 100 : 0;
    const netAe = priceAe + feesAe > 0 ? ((rentAe * 12 * (1 - chargesAe / 100) - serviceAe) / (priceAe + feesAe)) * 100 : 0;
    return { feesMa, feesAe, totalMa: priceMa + feesMa, totalAe: priceAe + feesAe, payMa, payAe, netMa, netAe };
  }, [priceMa, priceAe, registration, landRegistry, notary, agencyMa, transfer, agencyAe, emirate, downPct, ratePct, years, rentMa, rentAe, chargesMa, chargesAe, taxMa, serviceAe]);

  const aeInMad = convert(result.totalAe, 'AED', 'MAD', rates);

  function field(label: string, value: number, onChange: (value: number) => void, suffix?: string) {
    return (
      <label className="block text-sm">
        <span className="text-[#5C5852]">{label}{suffix ? ` (${suffix})` : ''}</span>
        <input
          type="number"
          value={value}
          onChange={(event) => onChange(Number(event.target.value) || 0)}
          className="mt-1 w-full rounded-full border border-[#E7E3DC] px-3 py-2"
        />
      </label>
    );
  }

  return (
    <section className="mt-8 grid gap-6 lg:grid-cols-2">
      <div className="rounded-[28px] border border-[#E7E3DC] bg-white p-5">
        <h2 className="font-display text-2xl">{locale === 'en' ? 'Morocco' : locale === 'ar' ? 'المغرب' : 'Maroc'}</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {field(locale === 'en' ? 'Price' : 'Prix', priceMa, setPriceMa, 'MAD')}
          {field(locale === 'en' ? 'Registration' : 'Enregistrement', registration, setRegistration, '%')}
          {field(locale === 'en' ? 'Land registry' : 'Conservation foncière', landRegistry, setLandRegistry, '%')}
          {field(locale === 'en' ? 'Notary, editable' : 'Notaire, modifiable', notary, setNotary, '%')}
          {field(locale === 'en' ? 'Agency, editable' : 'Agence, modifiable', agencyMa, setAgencyMa, '%')}
          {field(locale === 'en' ? 'Monthly rent' : 'Loyer mensuel', rentMa, setRentMa, 'MAD')}
          {field(locale === 'en' ? 'Charges' : 'Charges', chargesMa, setChargesMa, '%')}
          {field(locale === 'en' ? 'Annual tax, editable' : 'Taxe annuelle, modifiable', taxMa, setTaxMa, 'MAD')}
        </div>
        <p className="mt-4 text-sm text-[#5C5852]">{FEE_SOURCES.moroccoRegistration}</p>
        <p className="mt-2 text-sm text-[#5C5852]">{FEE_SOURCES.moroccoLandRegistry}</p>
        <dl className="mt-4 space-y-1 text-sm">
          <div className="flex justify-between"><dt>{locale === 'en' ? 'Acquisition costs' : 'Frais d’acquisition'}</dt><dd>{formatNumber(Math.round(result.feesMa), locale)} MAD</dd></div>
          <div className="flex justify-between"><dt>{locale === 'en' ? 'Total cash' : 'Total'}</dt><dd>{formatNumber(Math.round(result.totalMa), locale)} MAD</dd></div>
          <div className="flex justify-between"><dt>{locale === 'en' ? 'Monthly payment' : 'Mensualité'}</dt><dd>{formatNumber(Math.round(result.payMa), locale)} MAD</dd></div>
          <div className="flex justify-between"><dt>{locale === 'en' ? 'Net yield' : 'Rendement net'}</dt><dd>{result.netMa.toFixed(1)}%</dd></div>
        </dl>
      </div>

      <div className="rounded-[28px] border border-[#E7E3DC] bg-white p-5">
        <h2 className="font-display text-2xl">{locale === 'en' ? 'United Arab Emirates' : locale === 'ar' ? 'الإمارات' : 'Émirats'}</h2>
        <label className="mt-4 block text-sm">
          <span className="text-[#5C5852]">{locale === 'en' ? 'Emirate' : 'Émirat'}</span>
          <select
            value={emirate}
            onChange={(event) => {
              const next = event.target.value as EmirateId;
              setEmirate(next);
              setTransfer(publishedTransferRate(next) ?? 0);
            }}
            className="mt-1 w-full rounded-full border border-[#E7E3DC] px-3 py-2"
          >
            {EMIRATES.map((item) => (
              <option key={item.id} value={item.id}>{item[locale]}</option>
            ))}
          </select>
        </label>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {field(locale === 'en' ? 'Price' : 'Prix', priceAe, setPriceAe, 'AED')}
          {field(published == null ? (locale === 'en' ? 'Transfer fee, enter the rate' : 'Frais de transfert, saisir le taux') : (locale === 'en' ? 'Transfer fee' : 'Frais de transfert'), transfer, setTransfer, '%')}
          {field(locale === 'en' ? 'Agency, editable' : 'Agence, modifiable', agencyAe, setAgencyAe, '%')}
          {field(locale === 'en' ? 'Monthly rent' : 'Loyer mensuel', rentAe, setRentAe, 'AED')}
          {field(locale === 'en' ? 'Charges' : 'Charges', chargesAe, setChargesAe, '%')}
          {field(locale === 'en' ? 'Annual service charge, editable' : 'Charges de service, modifiable', serviceAe, setServiceAe, 'AED')}
        </div>
        <p className="mt-4 text-sm text-[#5C5852]">
          {emirate === 'dubai' ? FEE_SOURCES.dubaiTransfer : emirate === 'abu-dhabi' ? FEE_SOURCES.abuDhabiTransfer : (locale === 'en' ? 'No verified official transfer rate is stored for this emirate. Enter the rate from the competent authority.' : 'Aucun taux officiel vérifié n’est enregistré pour cet émirat. Saisissez le taux de l’autorité compétente.')}
        </p>
        {!aeZone ? (
          <p className="mt-2 text-sm text-[#5C5852]">
            {locale === 'en' ? 'No published zone for this emirate.' : 'Aucune zone publiée pour cet émirat.'}{' '}
            <a href={`/${locale}/contact`} className="underline">{locale === 'en' ? 'Request coverage' : 'Demander la couverture'}</a>
          </p>
        ) : null}
        <dl className="mt-4 space-y-1 text-sm">
          <div className="flex justify-between"><dt>{locale === 'en' ? 'Acquisition costs' : 'Frais d’acquisition'}</dt><dd>{formatNumber(Math.round(result.feesAe), locale)} AED</dd></div>
          <div className="flex justify-between"><dt>{locale === 'en' ? 'Total cash' : 'Total'}</dt><dd>{formatNumber(Math.round(result.totalAe), locale)} AED · {formatNumber(Math.round(aeInMad), locale)} MAD</dd></div>
          <div className="flex justify-between"><dt>{locale === 'en' ? 'Monthly payment' : 'Mensualité'}</dt><dd>{formatNumber(Math.round(result.payAe), locale)} AED</dd></div>
          <div className="flex justify-between"><dt>{locale === 'en' ? 'Net yield' : 'Rendement net'}</dt><dd>{result.netAe.toFixed(1)}%</dd></div>
        </dl>
      </div>

      <div className="rounded-[28px] border border-[#E7E3DC] bg-white p-5 lg:col-span-2">
        <p className="text-sm font-semibold">{locale === 'en' ? 'Financing, editable' : 'Financement, modifiable'}</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {field(locale === 'en' ? 'Down payment' : 'Apport', downPct, setDownPct, '%')}
          {field(locale === 'en' ? 'Rate' : 'Taux', ratePct, setRatePct, '%')}
          {field(locale === 'en' ? 'Years' : 'Durée', years, setYears)}
        </div>
      </div>
    </section>
  );
}
