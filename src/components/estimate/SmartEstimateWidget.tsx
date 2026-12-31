'use client';

import { useEffect, useMemo, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import type { ZoneMedian } from '@/lib/data';
import {
  computeSmartEstimate,
  type EstimateCondition,
  type EstimatePropertyType,
  type SmartEstimateResult
} from '@/lib/smart-estimate';

type MarketZone = ZoneMedian;
import { formatNumber } from '@/lib/currency';

type Locale = 'fr' | 'en' | 'ar';

const COPY = {
  fr: {
    eyebrow: 'Estimation Tivela',
    title: 'Estimer un bien, zone par zone',
    subtitle: 'Médianes anonymisées, fourchette basse / médiane / haute, rendement net après frais d’acquisition.',
    city: 'Ville',
    zone: 'Quartier',
    type: 'Type',
    surface: 'Surface (m²)',
    floor: 'Étage',
    condition: 'État',
    asking: 'Prix demandé (optionnel)',
    pool: 'Piscine',
    terrace: 'Terrasse',
    garden: 'Jardin',
    low: 'Bas',
    mid: 'Médiane',
    high: 'Haut',
    psm: 'Prix / m²',
    vsZone: 'Estimation vs médiane',
    askingVsZone: 'Prix demandé vs médiane',
    gross: 'Rendement brut',
    net: 'Rendement net',
    fees: 'Frais d’acquisition',
    opportunity: 'Opportunité : prix demandé au moins 12 % sous la médiane de zone.',
    confidence: 'Confiance',
    highC: 'élevée',
    mediumC: 'moyenne',
    lowC: 'basse',
    factors: 'Ce qui fait le prix',
    sell: 'Publier avec des agents vérifiés',
    offmarket: 'Demander une valorisation off-market',
    disclaimer: 'Estimation indicative Tivela — non contractuelle. Aucune annonce tierce n’est reprise.',
    apartment: 'Appartement',
    villa: 'Villa',
    penthouse: 'Penthouse',
    terrain: 'Terrain',
    to_refresh: 'À rafraîchir',
    good: 'Bon état',
    renovated: 'Rénové',
    new: 'Neuf'
  },
  en: {
    eyebrow: 'Tivela estimate',
    title: 'Value a home, zone by zone',
    subtitle: 'Anonymised medians, low / mid / high range, net yield after acquisition costs.',
    city: 'City',
    zone: 'Neighbourhood',
    type: 'Type',
    surface: 'Area (sqm)',
    floor: 'Floor',
    condition: 'Condition',
    asking: 'Asking price (optional)',
    pool: 'Pool',
    terrace: 'Terrace',
    garden: 'Garden',
    low: 'Low',
    mid: 'Mid',
    high: 'High',
    psm: 'Price / sqm',
    vsZone: 'Estimate vs median',
    askingVsZone: 'Asking vs median',
    gross: 'Gross yield',
    net: 'Net yield',
    fees: 'Acquisition costs',
    opportunity: 'Opportunity: asking price at least 12% below the zone median.',
    confidence: 'Confidence',
    highC: 'high',
    mediumC: 'medium',
    lowC: 'low',
    factors: 'What drives the price',
    sell: 'List with verified Tivela agents',
    offmarket: 'Request an off-market valuation',
    disclaimer: 'Indicative Tivela estimate — not contractual. No third-party listing is reused.',
    apartment: 'Apartment',
    villa: 'Villa',
    penthouse: 'Penthouse',
    terrain: 'Land',
    to_refresh: 'Needs refresh',
    good: 'Good',
    renovated: 'Renovated',
    new: 'New'
  },
  ar: {
    eyebrow: 'تقدير Tivela',
    title: 'قدّر عقاراً، منطقة بمنطقة',
    subtitle: 'متوسطات مجهولة المصدر، نطاق أدنى / وسيط / أعلى، وعائد صافٍ بعد رسوم الاقتناء.',
    city: 'المدينة',
    zone: 'الحي',
    type: 'النوع',
    surface: 'المساحة (م²)',
    floor: 'الطابق',
    condition: 'الحالة',
    asking: 'السعر المطلوب (اختياري)',
    pool: 'مسبح',
    terrace: 'شرفة',
    garden: 'حديقة',
    low: 'أدنى',
    mid: 'وسيط',
    high: 'أعلى',
    psm: 'السعر / م²',
    vsZone: 'التقدير مقابل الوسيط',
    askingVsZone: 'السعر المطلوب مقابل الوسيط',
    gross: 'العائد الإجمالي',
    net: 'العائد الصافي',
    fees: 'رسوم الاقتناء',
    opportunity: 'فرصة: السعر المطلوب أدنى بنسبة 12٪ على الأقل من وسيط المنطقة.',
    confidence: 'الثقة',
    highC: 'مرتفعة',
    mediumC: 'متوسطة',
    lowC: 'منخفضة',
    factors: 'ما الذي يحدد السعر',
    sell: 'انشر مع وكلاء Tivela المعتمدين',
    offmarket: 'اطلب تقييماً خارج السوق',
    disclaimer: 'تقدير Tivela إرشادي وغير تعاقدي. لا يُعاد استخدام أي إعلان لطرف ثالث.',
    apartment: 'شقة',
    villa: 'فيلا',
    penthouse: 'بنتهاوس',
    terrain: 'أرض',
    to_refresh: 'تحتاج تجديداً',
    good: 'جيدة',
    renovated: 'مجددة',
    new: 'جديدة'
  }
} as const;

export function SmartEstimateWidget({
  locale,
  defaultCity = 'casablanca',
  defaultZone = 'anfa-prestige',
  defaultType = 'apartment',
  defaultSurface = 120,
  askingPrice,
  askingCurrency,
  compact = false
}: {
  locale: Locale;
  defaultCity?: string;
  defaultZone?: string;
  defaultType?: EstimatePropertyType;
  defaultSurface?: number;
  askingPrice?: number;
  askingCurrency?: 'MAD' | 'AED' | 'EUR' | 'USD';
  compact?: boolean;
}) {
  const t = COPY[locale];
  const { code, rates, fmt } = useCurrency();
  const [city, setCity] = useState(defaultCity);
  const [catalog, setCatalog] = useState<ZoneMedian[]>([]);
  useEffect(() => {
    let alive = true;
    fetch('/api/market-zones')
      .then((res) => res.json())
      .then((payload: { zones?: ZoneMedian[] }) => {
        if (alive) setCatalog(payload.zones ?? []);
      })
      .catch(() => {
        if (alive) setCatalog([]);
      });
    return () => {
      alive = false;
    };
  }, []);
  const cities = useMemo(() => {
    const seen = new Map<string, ZoneMedian['cityLabel']>();
    for (const zone of catalog) if (!seen.has(zone.city)) seen.set(zone.city, zone.cityLabel);
    return Array.from(seen.entries()).map(([slug, label]) => ({ slug, label }));
  }, [catalog]);
  const zones = useMemo(() => catalog.filter((zone) => zone.city === city), [catalog, city]);
  const [zone, setZone] = useState(defaultZone);
  const [propertyType, setPropertyType] = useState<EstimatePropertyType>(defaultType);
  const [surfaceSqm, setSurfaceSqm] = useState(defaultSurface);
  const [floor, setFloor] = useState(3);
  const [condition, setCondition] = useState<EstimateCondition>('good');
  const [pool, setPool] = useState(false);
  const [terrace, setTerrace] = useState(false);
  const [garden, setGarden] = useState(false);
  const [asking, setAsking] = useState(askingPrice ? String(askingPrice) : '');

  useEffect(() => {
    setCity(defaultCity);
    setZone(defaultZone);
    setPropertyType(defaultType);
    setSurfaceSqm(defaultSurface);
  }, [defaultCity, defaultZone, defaultType, defaultSurface]);

  useEffect(() => {
    if (!zones.some((z) => z.slug === zone) && zones[0]) setZone(zones[0].slug);
  }, [zones, zone]);

  const [serverNote, setServerNote] = useState<string | null>(null);
  const [serverResult, setServerResult] = useState<SmartEstimateResult | null>(null);

  useEffect(() => {
    const selectedZone = zones.find((item) => item.slug === zone);
    if (!selectedZone) return;
    const parsedAsking = asking.trim() ? Number(asking) : undefined;
    void fetch('/api/estimate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        city,
        zone,
        propertyType,
        surfaceSqm,
        condition,
        floor: propertyType === 'apartment' || propertyType === 'penthouse' ? floor : undefined,
        amenities: { pool, terrace, garden },
        askingPrice: parsedAsking && parsedAsking > 0 ? parsedAsking : askingPrice,
        askingCurrency: askingCurrency ?? code,
        displayCurrency: code,
        locale
      })
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((body: (SmartEstimateResult & { dataNote?: { fr: string; en: string; ar: string } }) | null) => {
        if (!body) return;
        setServerResult(body);
        setServerNote(body.dataNote?.[locale] ?? null);
      })
      .catch(() => undefined);
  }, [city, zone, zones, propertyType, surfaceSqm, condition, floor, pool, terrace, garden, asking, askingPrice, askingCurrency, code, locale]);

  const localResult: SmartEstimateResult | null = useMemo(() => {
    try {
      const parsedAsking = asking.trim() ? Number(asking) : undefined;
      const selectedZone = zones.find((item) => item.slug === zone);
      if (!selectedZone) return null;
      return computeSmartEstimate({
        city,
        zone,
        propertyType,
        surfaceSqm,
        condition,
        floor: propertyType === 'apartment' || propertyType === 'penthouse' ? floor : undefined,
        amenities: { pool, terrace, garden },
        askingPrice: parsedAsking && parsedAsking > 0 ? parsedAsking : askingPrice,
        askingCurrency: askingCurrency ?? code,
        displayCurrency: code,
        locale,
        rates
      }, selectedZone);
    } catch {
      return null;
    }
  }, [city, zone, zones, propertyType, surfaceSqm, condition, floor, pool, terrace, garden, asking, askingPrice, askingCurrency, code, locale, rates]);

  const result = serverResult ?? localResult;
  const selected: MarketZone | undefined = zones.find((z) => z.slug === zone);
  const confLabel = result?.confidence === 'high' ? t.highC : result?.confidence === 'medium' ? t.mediumC : t.lowC;

  return (
    <section className={`border border-line bg-white pb-28 pe-14 md:pb-24 md:pe-8 ${compact ? 'p-5' : 'p-6 md:p-8'}`}>
      <p className="eyebrow">{t.eyebrow}</p>
      <h2 className={`font-display font-semibold tracking-tight ${compact ? 'mt-2 text-2xl' : 'mt-2 text-3xl'}`}>{t.title}</h2>
      {compact ? null : <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{t.subtitle}</p>}

      <div className={`mt-6 grid gap-3 ${compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-4'}`}>
        <label className="block">
          <span className="field-label">{t.city}</span>
          <select className="input" value={city} onChange={(e) => setCity(e.target.value)}>
            {cities.map((c) => (
              <option key={c.slug} value={c.slug}>{c.label[locale]}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="field-label">{t.zone}</span>
          <select className="input" value={zone} onChange={(e) => setZone(e.target.value)}>
            {zones.map((z) => (
              <option key={z.slug} value={z.slug}>{z.name[locale]}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="field-label">{t.type}</span>
          <select className="input" value={propertyType} onChange={(e) => setPropertyType(e.target.value as EstimatePropertyType)}>
            <option value="apartment">{t.apartment}</option>
            <option value="villa">{t.villa}</option>
            <option value="penthouse">{t.penthouse}</option>
            <option value="terrain">{t.terrain}</option>
          </select>
        </label>
        <label className="block">
          <span className="field-label">{t.surface}</span>
          <input className="input" type="number" min={15} max={8000} value={surfaceSqm} onChange={(e) => setSurfaceSqm(Number(e.target.value) || 15)} />
        </label>
        {propertyType === 'apartment' || propertyType === 'penthouse' ? (
          <label className="block">
            <span className="field-label">{t.floor}</span>
            <input className="input" type="number" min={0} max={80} value={floor} onChange={(e) => setFloor(Number(e.target.value) || 0)} />
          </label>
        ) : null}
        <label className="block">
          <span className="field-label">{t.condition}</span>
          <select className="input" value={condition} onChange={(e) => setCondition(e.target.value as EstimateCondition)}>
            <option value="to_refresh">{t.to_refresh}</option>
            <option value="good">{t.good}</option>
            <option value="renovated">{t.renovated}</option>
            <option value="new">{t.new}</option>
          </select>
        </label>
        <label className="block">
          <span className="field-label">{t.asking}</span>
          <input className="input" type="number" min={0} value={asking} onChange={(e) => setAsking(e.target.value)} placeholder={code} />
        </label>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {[
          { key: 'pool', on: pool, set: setPool, label: t.pool },
          { key: 'terrace', on: terrace, set: setTerrace, label: t.terrace },
          { key: 'garden', on: garden, set: setGarden, label: t.garden }
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => item.set(!item.on)}
            className={`inline-flex min-h-11 items-center rounded-lg border px-3 text-sm ${item.on ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink'}`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {result ? (
        <div className="mt-8">
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { label: t.low, value: result.low },
              { label: t.mid, value: result.mid },
              { label: t.high, value: result.high }
            ].map((item) => (
              <div key={item.label} className="border border-line p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">{item.label}</p>
                <p className="mt-2 text-2xl font-semibold tabular-nums">{fmt(item.value, result.currency, { compact: false })}</p>
              </div>
            ))}
          </div>

          <div className="mt-5">
            <div className="flex justify-between text-[11px] text-muted">
              <span>{t.low}</span>
              <span>{t.mid}</span>
              <span>{t.high}</span>
            </div>
            <div className="relative mt-2 h-1.5 bg-surface">
              <div className="absolute inset-y-0 start-[12%] end-[12%] bg-ink" />
              <div className="absolute top-1/2 start-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink" />
            </div>
          </div>

          <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-muted">{t.psm}</dt>
              <dd className="font-semibold tabular-nums">{formatNumber(result.pricePerSqm, locale)} {result.currency}</dd>
            </div>
            <div>
              <dt className="text-muted">{t.vsZone}</dt>
              <dd className="font-semibold tabular-nums">{result.deltaVsZonePct > 0 ? '+' : ''}{result.deltaVsZonePct.toFixed(1)}%</dd>
            </div>
            {result.askingDeltaVsZonePct != null ? (
              <div>
                <dt className="text-muted">{t.askingVsZone}</dt>
                <dd className="font-semibold tabular-nums">{result.askingDeltaVsZonePct > 0 ? '+' : ''}{result.askingDeltaVsZonePct.toFixed(1)}%</dd>
              </div>
            ) : null}
            <div>
              <dt className="text-muted">{t.gross} / {t.net}</dt>
              <dd className="font-semibold tabular-nums">{result.grossYieldPct.toFixed(1)}% · {result.netYieldPct.toFixed(1)}%</dd>
            </div>
            <div>
              <dt className="text-muted">{t.confidence} · {t.fees}</dt>
              <dd className="font-semibold">{confLabel} · {result.acquisitionCostPct}%</dd>
            </div>
          </dl>

          {result.opportunityFlag ? (
            <p className="mt-4 border border-line bg-surface px-4 py-3 text-sm">{t.opportunity}</p>
          ) : null}

          <div className="mt-6">
            <p className="text-sm font-semibold">{t.factors}</p>
            <ul className="mt-2 space-y-1 text-sm text-muted">
              {result.factors.map((f) => (
                <li key={f.fr}>{f[locale]}</li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <p className="mt-6 text-sm text-muted">{selected ? t.disclaimer : t.zone}</p>
      )}

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/sell" className="btn-primary">{t.sell}</Link>
        <Link href="/contact" className="btn-secondary">{t.offmarket}</Link>
      </div>
      {serverNote ? <p className="mt-4 text-xs leading-5 text-muted">{serverNote}</p> : null}
      <p className="mt-4 text-xs text-muted">{t.disclaimer}</p>
    </section>
  );
}
