'use client';

import { useEffect, useMemo, useState } from 'react';
import { EMIRATES, publishedTransferRate, type EmirateId } from '@/lib/fees/acquisition';
import type { ZoneMedian } from '@/lib/data';
import { convert, formatNumber, formatPercent } from '@/lib/currency';
import { LocaleNumberField } from '@/components/ui/LocaleNumberField';
import { useCurrency } from '@/components/providers/CurrencyProvider';

type Locale = 'fr' | 'en' | 'ar';

const SOURCES = {
  fr: [
    { href: 'https://tax.gov.ma/wps/portal/DGI/Vos-impots-procedures/Droits-d_enregistrement', label: 'CGI, art. 133 · enregistrement 4 %' },
    { href: 'https://www.ancfcc.gov.ma/media/3895/tarifs-fr.pdf', label: 'ANCFCC, décret 2-16-375 · 1,5 % + 100 MAD, minimum 500 MAD' },
    { href: 'https://dubailand.gov.ae/en/eservices/property-sale-registration/', label: 'DLD · transfert 4 %, titre 250 AED, trustee 4 000 ou 2 000 AED + TVA' },
    { href: 'https://services.dari.ae/consumer-services/registration-of-sale-and-purchase-of-land-and-real-estate/', label: 'DARI · enregistrement 2 % à Abu Dhabi' }
  ],
  en: [
    { href: 'https://tax.gov.ma/wps/portal/DGI/Vos-impots-procedures/Droits-d_enregistrement', label: 'CGI art. 133 · 4% registration' },
    { href: 'https://www.ancfcc.gov.ma/media/3895/tarifs-fr.pdf', label: 'ANCFCC decree 2-16-375 · 1.5% + MAD 100, minimum MAD 500' },
    { href: 'https://dubailand.gov.ae/en/eservices/property-sale-registration/', label: 'DLD · 4% transfer, AED 250 title deed, trustee AED 4,000 or 2,000 + VAT' },
    { href: 'https://services.dari.ae/consumer-services/registration-of-sale-and-purchase-of-land-and-real-estate/', label: 'DARI · 2% registration in Abu Dhabi' }
  ],
  ar: [
    { href: 'https://tax.gov.ma/wps/portal/DGI/Vos-impots-procedures/Droits-d_enregistrement', label: 'المدونة العامة للضرائب، المادة 133 · تسجيل 4٪' },
    { href: 'https://www.ancfcc.gov.ma/media/3895/tarifs-fr.pdf', label: 'المحافظة العقارية، المرسوم 2-16-375 · 1.5٪ + 100 درهم، حد أدنى 500 درهم' },
    { href: 'https://dubailand.gov.ae/en/eservices/property-sale-registration/', label: 'دائرة الأراضي · نقل 4٪، سند 250 درهماً، أمين 4 000 أو 2 000 + ضريبة' },
    { href: 'https://services.dari.ae/consumer-services/registration-of-sale-and-purchase-of-land-and-real-estate/', label: 'داري · تسجيل 2٪ في أبوظبي' }
  ]
} as const;

function monthlyPayment(principal: number, annualRate: number, years: number): number {
  if (principal <= 0 || years <= 0) return 0;
  const monthly = annualRate / 100 / 12;
  const n = years * 12;
  if (monthly === 0) return principal / n;
  return (principal * monthly) / (1 - (1 + monthly) ** -n);
}

function moroccoRegistry(price: number) {
  if (price <= 0) return 0;
  return Math.max(price * 0.015 + 100, 500);
}

function dubaiTrustee(priceAed: number) {
  if (priceAed <= 0) return 0;
  return priceAed < 500_000 ? 2_100 : 4_200;
}

function readNumber(params: URLSearchParams, key: string, fallback: number) {
  const value = Number(params.get(key));
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

export function TrueCostCompare({ locale, zones }: { locale: Locale; zones: ZoneMedian[] }) {
  const { code, rates } = useCurrency();
  const maZone = zones.find((zone) => zone.slug === 'anfa-prestige') ?? zones.find((zone) => zone.country === 'MA');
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
  const [downMa, setDownMa] = useState(20);
  const [rateMa, setRateMa] = useState(4.7);
  const [yearsMa, setYearsMa] = useState(20);
  const [downAe, setDownAe] = useState(25);
  const [rateAe, setRateAe] = useState(4.25);
  const [yearsAe, setYearsAe] = useState(20);
  const [rentMa, setRentMa] = useState(12_000);
  const [rentAe, setRentAe] = useState(9_000);
  const [chargesMa, setChargesMa] = useState(8);
  const [chargesAe, setChargesAe] = useState(8);
  const [taxMa, setTaxMa] = useState(0);
  const [serviceAe, setServiceAe] = useState(0);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const zoneSlug = params.get('zone');
    const zone = zones.find((item) => item.slug === zoneSlug);
    if (zone?.country === 'MA') setPriceMa(Math.round(zone.medianPricePerSqm * 120));
    if (zone?.country === 'AE') {
      setPriceAe(Math.round(zone.medianPricePerSqm * 100));
      if (zone.emirate) setEmirate(zone.emirate as EmirateId);
    }
    setPriceMa((current) => readNumber(params, 'priceMa', current));
    setPriceAe((current) => readNumber(params, 'priceAe', current));
    setDownMa((current) => readNumber(params, 'downMa', current));
    setDownAe((current) => readNumber(params, 'downAe', current));
    setRateMa((current) => readNumber(params, 'rateMa', current));
    setRateAe((current) => readNumber(params, 'rateAe', current));
    setYearsMa((current) => readNumber(params, 'yearsMa', current));
    setYearsAe((current) => readNumber(params, 'yearsAe', current));
  }, [zones]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    params.set('tab', 'cout');
    params.set('priceMa', String(priceMa));
    params.set('priceAe', String(priceAe));
    params.set('downMa', String(downMa));
    params.set('downAe', String(downAe));
    params.set('rateMa', String(rateMa));
    params.set('rateAe', String(rateAe));
    params.set('yearsMa', String(yearsMa));
    params.set('yearsAe', String(yearsAe));
    params.set('emirate', emirate);
    window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
  }, [priceMa, priceAe, downMa, downAe, rateMa, rateAe, yearsMa, yearsAe, emirate]);

  const result = useMemo(() => {
    const registryMa = landRegistry === 1.5 ? moroccoRegistry(priceMa) : priceMa * (landRegistry / 100);
    const feesMa = priceMa * ((registration + notary + agencyMa) / 100) + registryMa;
    const trustee = emirate === 'dubai' ? dubaiTrustee(priceAe) : 0;
    const title = emirate === 'dubai' ? 250 : 0;
    const feesAe = priceAe * ((transfer + agencyAe) / 100) + trustee + title;
    const loanMa = priceMa * (1 - downMa / 100);
    const loanAe = priceAe * (1 - downAe / 100);
    const payMa = monthlyPayment(loanMa, rateMa, yearsMa);
    const payAe = monthlyPayment(loanAe, rateAe, yearsAe);
    const netMa = priceMa + feesMa > 0 ? ((rentMa * 12 * (1 - chargesMa / 100) - taxMa) / (priceMa + feesMa)) * 100 : 0;
    const netAe = priceAe + feesAe > 0 ? ((rentAe * 12 * (1 - chargesAe / 100) - serviceAe) / (priceAe + feesAe)) * 100 : 0;
    return {
      registryMa,
      feesMa,
      feesAe,
      trustee,
      title,
      totalMa: priceMa + feesMa,
      totalAe: priceAe + feesAe,
      payMa,
      payAe,
      netMa,
      netAe,
      registrationMa: priceMa * (registration / 100),
      notaryMa: priceMa * (notary / 100),
      agencyCostMa: priceMa * (agencyMa / 100),
      transferAe: priceAe * (transfer / 100),
      agencyCostAe: priceAe * (agencyAe / 100)
    };
  }, [priceMa, priceAe, registration, landRegistry, notary, agencyMa, transfer, agencyAe, emirate, downMa, downAe, rateMa, rateAe, yearsMa, yearsAe, rentMa, rentAe, chargesMa, chargesAe, taxMa, serviceAe]);

  const upfrontMa = priceMa * (downMa / 100) + result.feesMa;
  const upfrontAe = priceAe * (downAe / 100) + result.feesAe;
  const totalMaDisplay = convert(upfrontMa, 'MAD', code, rates);
  const totalAeDisplay = convert(upfrontAe, 'AED', code, rates);
  const maxFee = Math.max(result.registrationMa, result.registryMa, result.notaryMa, result.agencyCostMa, convert(result.transferAe, 'AED', 'MAD', rates), convert(result.trustee + result.title, 'AED', 'MAD', rates), 1);

  function field(label: string, value: number, onChange: (value: number) => void, suffix?: string) {
    return (
      <label className="block text-sm">
        <span className="text-[#5C5852]">{label}{suffix ? ` · ${suffix}` : ''}</span>
        <LocaleNumberField
          value={value}
          locale={locale}
          digits={suffix === '%' ? 2 : 0}
          onChange={onChange}
          className="mt-1 w-full rounded-full border border-[#E7E3DC] bg-white px-3 py-2"
        />
      </label>
    );
  }

  function bar(label: string, amountMad: number, color: string) {
    return (
      <div className="grid grid-cols-[8.5rem_1fr_auto] items-center gap-3 text-sm">
        <span className="truncate text-[#5C5852]">{label}</span>
        <div className="h-2.5 overflow-hidden rounded-full bg-[#E7E3DC]">
          <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${(amountMad / maxFee) * 100}%`, background: color }} />
        </div>
        <span className="tabular-nums">{formatNumber(Math.round(convert(amountMad, 'MAD', code, rates)), locale)} {code}</span>
      </div>
    );
  }

  return (
    <section className="mt-8 space-y-6">
      <div className="rounded-[28px] border border-white/70 bg-white/80 p-5 shadow-card backdrop-blur md:p-7">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{locale === 'en' ? 'Same currency' : locale === 'ar' ? 'عملة واحدة' : 'Une seule devise'}</p>
        <h2 className="mt-2 font-display text-3xl font-semibold">
          {locale === 'en' ? <>Cash at entry, in <em className="font-editorial text-cobalt">{code}</em></> : locale === 'ar' ? <>النقد عند الدخول، بـ <em className="font-editorial text-cobalt">{code}</em></> : <>Cash à l’entrée, en <em className="font-editorial text-cobalt">{code}</em></>}
        </h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="rounded-[22px] bg-[#FAF9F6] p-4">
            <p className="text-sm text-[#5C5852]">{locale === 'en' ? 'Morocco' : locale === 'ar' ? 'المغرب' : 'Maroc'}</p>
            <p className="mt-1 text-3xl font-semibold tabular-nums">{formatNumber(Math.round(totalMaDisplay), locale)} {code}</p>
            <p className="mt-1 text-sm text-[#5C5852]">{formatNumber(Math.round(upfrontMa), locale)} MAD · {locale === 'en' ? 'down payment + fees' : locale === 'ar' ? 'الدفعة الأولى + الرسوم' : 'apport + frais'}</p>
          </div>
          <div className="rounded-[22px] bg-[#FAF9F6] p-4">
            <p className="text-sm text-[#5C5852]">{locale === 'en' ? 'United Arab Emirates' : locale === 'ar' ? 'الإمارات' : 'Émirats'}</p>
            <p className="mt-1 text-3xl font-semibold tabular-nums">{formatNumber(Math.round(totalAeDisplay), locale)} {code}</p>
            <p className="mt-1 text-sm text-[#5C5852]">{formatNumber(Math.round(upfrontAe), locale)} AED · {locale === 'en' ? 'down payment + fees' : locale === 'ar' ? 'الدفعة الأولى + الرسوم' : 'apport + frais'}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-[28px] border border-[#E7E3DC] bg-white p-5 shadow-card md:p-6">
          <h2 className="font-display text-2xl font-semibold">{locale === 'en' ? 'Morocco' : locale === 'ar' ? 'المغرب' : 'Maroc'}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {field(locale === 'en' ? 'Price' : locale === 'ar' ? 'الثمن' : 'Prix', priceMa, setPriceMa, 'MAD')}
            {field(locale === 'en' ? 'Registration' : locale === 'ar' ? 'التسجيل' : 'Enregistrement', registration, setRegistration, '%')}
            {field(locale === 'en' ? 'Land registry rate' : locale === 'ar' ? 'نسبة المحافظة العقارية' : 'Taux de conservation', landRegistry, setLandRegistry, '%')}
            {field(locale === 'en' ? 'Notary' : locale === 'ar' ? 'الموثق' : 'Notaire', notary, setNotary, '%')}
            {field(locale === 'en' ? 'Agency' : locale === 'ar' ? 'الوكالة' : 'Agence', agencyMa, setAgencyMa, '%')}
            {field(locale === 'en' ? 'Monthly rent' : locale === 'ar' ? 'الإيجار الشهري' : 'Loyer mensuel', rentMa, setRentMa, 'MAD')}
            {field(locale === 'en' ? 'Charges' : 'Charges', chargesMa, setChargesMa, '%')}
            {field(locale === 'en' ? 'Annual tax' : locale === 'ar' ? 'الضريبة السنوية' : 'Taxe annuelle', taxMa, setTaxMa, 'MAD')}
            {field(locale === 'en' ? 'Down payment' : locale === 'ar' ? 'الدفعة الأولى' : 'Apport', downMa, setDownMa, '%')}
            {field(locale === 'en' ? 'Rate' : locale === 'ar' ? 'النسبة' : 'Taux', rateMa, setRateMa, '%')}
            {field(locale === 'en' ? 'Years' : locale === 'ar' ? 'المدة' : 'Durée', yearsMa, setYearsMa)}
          </div>
          <dl className="mt-4 space-y-1 text-sm">
            <div className="flex justify-between gap-3"><dt>{locale === 'en' ? 'Land registry' : locale === 'ar' ? 'المحافظة العقارية' : 'Conservation foncière'}</dt><dd className="tabular-nums">{formatNumber(Math.round(result.registryMa), locale)} MAD</dd></div>
            <div className="flex justify-between gap-3"><dt>{locale === 'en' ? 'Acquisition costs' : locale === 'ar' ? 'تكاليف الاقتناء' : 'Frais d’acquisition'}</dt><dd className="tabular-nums">{formatNumber(Math.round(result.feesMa), locale)} MAD</dd></div>
            <div className="flex justify-between gap-3"><dt>{locale === 'en' ? 'Monthly payment' : locale === 'ar' ? 'القسط الشهري' : 'Mensualité'}</dt><dd className="tabular-nums">{formatNumber(Math.round(result.payMa), locale)} MAD</dd></div>
            <div className="flex justify-between gap-3"><dt>{locale === 'en' ? 'Net yield' : locale === 'ar' ? 'العائد الصافي' : 'Rendement net'}</dt><dd className="tabular-nums">{formatPercent(result.netMa, locale)}</dd></div>
          </dl>
        </div>

        <div className="rounded-[28px] border border-[#E7E3DC] bg-white p-5 shadow-card md:p-6">
          <h2 className="font-display text-2xl font-semibold">{locale === 'en' ? 'United Arab Emirates' : locale === 'ar' ? 'الإمارات' : 'Émirats'}</h2>
          <label className="mt-4 block text-sm">
            <span className="text-[#5C5852]">{locale === 'en' ? 'Emirate' : locale === 'ar' ? 'الإمارة' : 'Émirat'}</span>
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
            {field(locale === 'en' ? 'Price' : locale === 'ar' ? 'الثمن' : 'Prix', priceAe, setPriceAe, 'AED')}
            {field(published == null ? (locale === 'en' ? 'Transfer fee, enter the rate' : locale === 'ar' ? 'رسوم النقل، أدخل النسبة' : 'Frais de transfert, saisir le taux') : (locale === 'en' ? 'Transfer fee' : locale === 'ar' ? 'رسوم النقل' : 'Frais de transfert'), transfer, setTransfer, '%')}
            {field(locale === 'en' ? 'Agency' : locale === 'ar' ? 'الوكالة' : 'Agence', agencyAe, setAgencyAe, '%')}
            {field(locale === 'en' ? 'Monthly rent' : locale === 'ar' ? 'الإيجار الشهري' : 'Loyer mensuel', rentAe, setRentAe, 'AED')}
            {field(locale === 'en' ? 'Charges' : 'Charges', chargesAe, setChargesAe, '%')}
            {field(locale === 'en' ? 'Annual service charge' : locale === 'ar' ? 'رسوم الخدمة السنوية' : 'Charges de service', serviceAe, setServiceAe, 'AED')}
            {field(locale === 'en' ? 'Down payment' : locale === 'ar' ? 'الدفعة الأولى' : 'Apport', downAe, setDownAe, '%')}
            {field(locale === 'en' ? 'Rate' : locale === 'ar' ? 'النسبة' : 'Taux', rateAe, setRateAe, '%')}
            {field(locale === 'en' ? 'Years' : locale === 'ar' ? 'المدة' : 'Durée', yearsAe, setYearsAe)}
          </div>
          {published == null ? (
            <p className="mt-3 text-sm text-[#5C5852]">
              {locale === 'en' ? 'No verified official transfer rate is stored for this emirate. Enter the rate from the competent authority.' : locale === 'ar' ? 'لا توجد نسبة رسمية موثقة لهذه الإمارة. أدخل النسبة من الجهة المختصة.' : 'Aucun taux officiel vérifié n’est enregistré pour cet émirat. Saisissez le taux de l’autorité compétente.'}
            </p>
          ) : null}
          {!aeZone ? (
            <p className="mt-2 text-sm text-[#5C5852]">
              {locale === 'en' ? 'No published zone for this emirate.' : locale === 'ar' ? 'لا منطقة منشورة لهذه الإمارة.' : 'Aucune zone publiée pour cet émirat.'}{' '}
              <a href={`/${locale}/contact`} className="underline">{locale === 'en' ? 'Request coverage' : locale === 'ar' ? 'طلب التغطية' : 'Demander la couverture'}</a>
            </p>
          ) : null}
          <dl className="mt-4 space-y-1 text-sm">
            {emirate === 'dubai' ? <div className="flex justify-between gap-3"><dt>{locale === 'en' ? 'Trustee, VAT included' : locale === 'ar' ? 'الأمين، شامل الضريبة' : 'Trustee, TVA comprise'}</dt><dd className="tabular-nums">{formatNumber(result.trustee, locale)} AED</dd></div> : null}
            {emirate === 'dubai' ? <div className="flex justify-between gap-3"><dt>{locale === 'en' ? 'Title deed' : locale === 'ar' ? 'سند الملكية' : 'Titre de propriété'}</dt><dd className="tabular-nums">{formatNumber(result.title, locale)} AED</dd></div> : null}
            <div className="flex justify-between gap-3"><dt>{locale === 'en' ? 'Acquisition costs' : locale === 'ar' ? 'تكاليف الاقتناء' : 'Frais d’acquisition'}</dt><dd className="tabular-nums">{formatNumber(Math.round(result.feesAe), locale)} AED</dd></div>
            <div className="flex justify-between gap-3"><dt>{locale === 'en' ? 'Monthly payment' : locale === 'ar' ? 'القسط الشهري' : 'Mensualité'}</dt><dd className="tabular-nums">{formatNumber(Math.round(result.payAe), locale)} AED</dd></div>
            <div className="flex justify-between gap-3"><dt>{locale === 'en' ? 'Net yield' : locale === 'ar' ? 'العائد الصافي' : 'Rendement net'}</dt><dd className="tabular-nums">{formatPercent(result.netAe, locale)}</dd></div>
          </dl>
        </div>
      </div>

      <div className="rounded-[28px] border border-[#E7E3DC] bg-white p-5 shadow-card md:p-7">
        <h3 className="font-display text-2xl font-semibold">
          {locale === 'en' ? <>Cost <em className="font-editorial text-cobalt">breakdown</em></> : locale === 'ar' ? <>تفصيل <em className="font-editorial text-cobalt">التكاليف</em></> : <>Répartition des <em className="font-editorial text-cobalt">frais</em></>}
        </h3>
        <div className="mt-5 space-y-3">
          {bar(locale === 'en' ? 'MA registration' : locale === 'ar' ? 'تسجيل المغرب' : 'Enregistrement MA', result.registrationMa, '#1d6fd8')}
          {bar(locale === 'en' ? 'MA land registry' : locale === 'ar' ? 'محافظة المغرب' : 'Conservation MA', result.registryMa, '#1d6fd8')}
          {bar(locale === 'en' ? 'MA notary' : locale === 'ar' ? 'موثق المغرب' : 'Notaire MA', result.notaryMa, '#7aa7e8')}
          {bar(locale === 'en' ? 'MA agency' : locale === 'ar' ? 'وكالة المغرب' : 'Agence MA', result.agencyCostMa, '#7aa7e8')}
          {bar(locale === 'en' ? 'UAE transfer' : locale === 'ar' ? 'نقل الإمارات' : 'Transfert EAU', convert(result.transferAe, 'AED', 'MAD', rates), '#0f9d6e')}
          {bar(locale === 'en' ? 'UAE agency' : locale === 'ar' ? 'وكالة الإمارات' : 'Agence EAU', convert(result.agencyCostAe, 'AED', 'MAD', rates), '#0f9d6e')}
          {bar(locale === 'en' ? 'Dubai trustee and title' : locale === 'ar' ? 'أمين دبي والسند' : 'Trustee et titre Dubaï', convert(result.trustee + result.title, 'AED', 'MAD', rates), '#c47b2b')}
        </div>
      </div>

      <div className="rounded-[28px] border border-[#E7E3DC] bg-white/80 p-5 shadow-card">
        <p className="text-sm font-semibold">{locale === 'en' ? 'Official sources' : locale === 'ar' ? 'المصادر الرسمية' : 'Sources officielles'}</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {SOURCES[locale].map((source) => (
            <li key={source.href}>
              <a href={source.href} target="_blank" rel="noreferrer" className="inline-flex rounded-full border border-[#E7E3DC] bg-white px-3 py-1.5 text-xs font-semibold text-[#111111]">
                {source.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs leading-5 text-[#5C5852]">
          {locale === 'en'
            ? 'Notary, agency, tax and service charges stay editable. The land-registry line uses 1.5% + MAD 100, with a MAD 500 minimum, when the rate is left at 1.5%.'
            : locale === 'ar'
              ? 'يبقى الموثق والوكالة والضريبة ورسوم الخدمة قابلة للتعديل. بند المحافظة يستخدم 1.5٪ + 100 درهم، بحد أدنى 500 درهم، عندما تُترك النسبة عند 1.5٪.'
              : 'Notaire, agence, taxe et charges de service restent modifiables. La ligne de conservation applique 1,5 % + 100 MAD, minimum 500 MAD, lorsque le taux reste à 1,5 %.'}
        </p>
      </div>
    </section>
  );
}
