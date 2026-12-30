'use client';

import { useMemo, useState } from 'react';
import type { ZoneMedian } from '@/lib/data';
import { zoneNameOf } from '@/lib/data';
import { formatNumber } from '@/lib/currency';

export function TrueCostCompare({
  locale,
  zones,
  initialZone,
  initialBudget,
  initialCurrency
}: {
  locale: 'fr' | 'en' | 'ar';
  zones: ZoneMedian[];
  initialZone?: string;
  initialBudget?: number;
  initialCurrency?: string;
}) {
  const ma = zones.find((z) => z.country === 'MA' && (!initialZone || z.slug === initialZone)) ?? zones.find((z) => z.country === 'MA');
  const ae = zones.find((z) => z.country === 'AE' && z.slug === initialZone) ?? zones.find((z) => z.country === 'AE');
  const [priceMa, setPriceMa] = useState(initialBudget && (!initialCurrency || initialCurrency === 'MAD') ? initialBudget : 2500000);
  const [priceAe, setPriceAe] = useState(initialBudget && initialCurrency === 'AED' ? initialBudget : 1800000);
  const [maReg, setMaReg] = useState(4);
  const [maLand, setMaLand] = useState(1.5);
  const [maNotary, setMaNotary] = useState(1.1);
  const [maAgency, setMaAgency] = useState(2.5);
  const [aeFee, setAeFee] = useState(ae?.transferFeeRate ? ae.transferFeeRate * 100 : 4);
  const [rentMa, setRentMa] = useState(9000);
  const [rentAe, setRentAe] = useState(8000);
  const [charges, setCharges] = useState(8);

  const result = useMemo(() => {
    const feesMa = priceMa * ((maReg + maLand + maNotary + maAgency) / 100);
    const feesAe = priceAe * (aeFee / 100);
    const netMa = priceMa + feesMa > 0 ? ((rentMa * 12 * (1 - charges / 100)) / (priceMa + feesMa)) * 100 : 0;
    const netAe = priceAe + feesAe > 0 ? ((rentAe * 12 * (1 - charges / 100)) / (priceAe + feesAe)) * 100 : 0;
    return { feesMa, feesAe, totalMa: priceMa + feesMa, totalAe: priceAe + feesAe, netMa, netAe };
  }, [priceMa, priceAe, maReg, maLand, maNotary, maAgency, aeFee, rentMa, rentAe, charges]);

  return (
    <section className="mx-auto max-w-[1180px] px-4 py-10 md:px-8">
      <h2 className="font-display text-3xl font-medium">
        {locale === 'en' ? 'True cost, Morocco vs UAE' : locale === 'ar' ? 'التكلفة الحقيقية، المغرب والإمارات' : 'Coût réel, Maroc vs Émirats'}
      </h2>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        {locale === 'en'
          ? 'Editable assumptions. Morocco: registration 4%, land registration 1.5%, notary about 1.1%, agency 2.5–5% excl. tax. Dubai sale registration is 4% shared; other emirates use their published transfer fee when known.'
          : 'Hypothèses modifiables. Maroc : enregistrement 4 %, conservation 1,5 %, notaire environ 1,1 %, agence 2,5–5 % HT. À Dubaï, l’enregistrement de vente est de 4 % partagés ; les autres émirats utilisent leurs frais publiés lorsqu’ils sont connus.'}
      </p>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <article className="rounded-[28px] bg-white p-5 shadow-card">
          <p className="font-semibold">{ma ? zoneNameOf(ma, locale) : 'Maroc'}</p>
          <label className="mt-3 block text-xs text-muted">Prix MAD<input className="input mt-1" type="number" value={priceMa} onChange={(e) => setPriceMa(Number(e.target.value))} /></label>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <label className="text-xs">Enregistrement %<input className="input mt-1" type="number" value={maReg} onChange={(e) => setMaReg(Number(e.target.value))} /></label>
            <label className="text-xs">Conservation %<input className="input mt-1" type="number" value={maLand} onChange={(e) => setMaLand(Number(e.target.value))} /></label>
            <label className="text-xs">Notaire %<input className="input mt-1" type="number" value={maNotary} onChange={(e) => setMaNotary(Number(e.target.value))} /></label>
            <label className="text-xs">Agence %<input className="input mt-1" type="number" value={maAgency} onChange={(e) => setMaAgency(Number(e.target.value))} /></label>
          </div>
          <label className="mt-3 block text-xs">Loyer mensuel MAD<input className="input mt-1" type="number" value={rentMa} onChange={(e) => setRentMa(Number(e.target.value))} /></label>
          <p className="mt-4 text-2xl font-semibold tabular-nums">{formatNumber(Math.round(result.totalMa), locale)} MAD</p>
          <p className="text-sm text-muted">Frais {formatNumber(Math.round(result.feesMa), locale)} · rendement net {result.netMa.toFixed(1)}%</p>
        </article>
        <article className="rounded-[28px] bg-white p-5 shadow-card">
          <p className="font-semibold">{ae ? zoneNameOf(ae, locale) : 'Émirats'}</p>
          <label className="mt-3 block text-xs text-muted">Prix AED<input className="input mt-1" type="number" value={priceAe} onChange={(e) => setPriceAe(Number(e.target.value))} /></label>
          <label className="mt-3 block text-xs">Frais de transfert %<input className="input mt-1" type="number" value={aeFee} onChange={(e) => setAeFee(Number(e.target.value))} /></label>
          <label className="mt-3 block text-xs">Loyer mensuel AED<input className="input mt-1" type="number" value={rentAe} onChange={(e) => setRentAe(Number(e.target.value))} /></label>
          <label className="mt-3 block text-xs">Charges, vacance, gestion %<input className="input mt-1" type="number" value={charges} onChange={(e) => setCharges(Number(e.target.value))} /></label>
          <p className="mt-4 text-2xl font-semibold tabular-nums">{formatNumber(Math.round(result.totalAe), locale)} AED</p>
          <p className="text-sm text-muted">Frais {formatNumber(Math.round(result.feesAe), locale)} · rendement net {result.netAe.toFixed(1)}%</p>
        </article>
      </div>
    </section>
  );
}
