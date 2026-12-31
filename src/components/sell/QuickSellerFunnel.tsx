'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Image from 'next/image';
import { IVORY_BLUR } from '@/lib/blur';
import { Check, Shield } from 'lucide-react';
import type { AgencyLocale } from '@/components/agencies/agency-locale';
import type { ZoneMedian } from '@/lib/data';

type AgencyCity = string;
type SaleMode = 'three_offers' | 'off_market';
type SellerAmenity = 'pool' | 'garden' | 'view' | 'renovated';
type SellerPropertyType = 'villa' | 'apartment' | 'penthouse' | 'land' | 'riad';

function formatMoney(value: number, currency: 'MAD' | 'AED', locale: string): string {
  const tag = locale === 'ar' ? 'ar-MA' : locale === 'en' ? 'en-GB' : 'fr-MA';
  return new Intl.NumberFormat(tag, { style: 'currency', currency, maximumFractionDigits: 0 }).format(value);
}
import { AnimatedCounter, FadeRise, MagneticButton } from '@/components/motion';

const COPY = {
  fr: {
    eyebrow: 'Vente express · 30 secondes',
    before: 'Estimez, choisissez,',
    accent: 'confiez',
    subtitle: 'Quatre étapes. Une fourchette marché. Vos coordonnées restent masquées jusqu’à ce que vous choisissiez votre agent. Maroc & Émirats Arabes Unis.',
    corridor: 'Maroc & Émirats Arabes Unis',
    step: 'Étape',
    of: 'sur',
    type: 'Type de bien',
    city: 'Ville',
    zone: 'Quartier',
    villa: 'Villa',
    apartment: 'Appartement',
    penthouse: 'Penthouse',
    land: 'Terrain',
    riad: 'Riad / Immeuble',
    surface: 'Surface (m²)',
    rooms: 'Pièces',
    amenities: 'Atouts clés',
    pool: 'Piscine',
    garden: 'Jardin',
    view: 'Vue mer / golf',
    renovated: 'Neuf / rénové',
    estimate: 'Fourchette marché indicative',
    estimateNote: 'Lecture indicative à partir de la surface, du quartier et des atouts. Ce n’est pas une expertise contractuelle.',
    mode: 'Mode de vente',
    three: 'Recevoir 3 propositions d’agences vérifiées',
    threeHint: 'Tivela sélectionne trois maisons adaptées à votre bien.',
    off: 'Vente Off-Market confidentielle',
    offHint: 'Aucun affichage public. Un cercle restreint d’acheteurs qualifiés.',
    name: 'Nom',
    phone: 'WhatsApp / téléphone',
    email: 'Email',
    privacy: 'Vos coordonnées restent masquées jusqu’à ce que vous choisissiez votre agent',
    next: 'Continuer',
    back: 'Retour',
    submit: 'Recevoir ma confirmation',
    sending: 'Envoi…',
    need: 'Complétez cette étape pour continuer.',
    contactNeed: 'Indiquez votre nom et un WhatsApp ou un email.',
    doneEyebrow: 'Confirmation',
    doneTitle: 'Demande',
    doneAccent: 'vérifiée',
    doneBody: 'Un concierge Tivela prépare la suite : estimation consolidée, puis les propositions ou le canal off-market selon votre choix.',
    nextSteps: 'Prochaines étapes',
    s1: 'Contrôle du dossier sous quelques heures ouvrées.',
    s2: 'Vos coordonnées restent masquées tant que vous n’avez pas choisi.',
    s3: 'Vous validez l’agence ou le canal confidentiel avant toute mise en relation.',
    wa: 'Écrire au concierge WhatsApp',
    waFallback: 'Contacter Tivela',
    sideTitle: 'Une lecture claire, avant toute mise en relation.',
    sideText: 'Photographie réelle, fourchette indicative, et un desk unique pour le Maroc et les Émirats Arabes Unis.'
  },
  en: {
    eyebrow: 'Express sale · 30 seconds',
    before: 'Estimate, choose,',
    accent: 'entrust',
    subtitle: 'Four steps. A market range. Your details stay hidden until you choose your agent. Morocco & United Arab Emirates.',
    corridor: 'Morocco & United Arab Emirates',
    step: 'Step',
    of: 'of',
    type: 'Property type',
    city: 'City',
    zone: 'District',
    villa: 'Villa',
    apartment: 'Apartment',
    penthouse: 'Penthouse',
    land: 'Land',
    riad: 'Riad / Building',
    surface: 'Area (m²)',
    rooms: 'Rooms',
    amenities: 'Key assets',
    pool: 'Pool',
    garden: 'Garden',
    view: 'Sea / golf view',
    renovated: 'New / renovated',
    estimate: 'Indicative market range',
    estimateNote: 'Indicative reading from area, district and assets. This is not a contractual valuation.',
    mode: 'Sale mode',
    three: 'Receive 3 proposals from verified agencies',
    threeHint: 'Tivela selects three houses suited to your property.',
    off: 'Confidential off-market sale',
    offHint: 'No public listing. A tight circle of qualified buyers.',
    name: 'Name',
    phone: 'WhatsApp / phone',
    email: 'Email',
    privacy: 'Your details stay hidden until you choose your agent',
    next: 'Continue',
    back: 'Back',
    submit: 'Receive my confirmation',
    sending: 'Sending…',
    need: 'Complete this step to continue.',
    contactNeed: 'Add your name and a WhatsApp number or email.',
    doneEyebrow: 'Confirmation',
    doneTitle: 'Request',
    doneAccent: 'verified',
    doneBody: 'A Tivela concierge prepares the next step: a consolidated estimate, then proposals or the off-market channel you chose.',
    nextSteps: 'Next steps',
    s1: 'File review within a few business hours.',
    s2: 'Your details stay hidden until you choose.',
    s3: 'You approve the agency or confidential channel before any introduction.',
    wa: 'Message the WhatsApp concierge',
    waFallback: 'Contact Tivela',
    sideTitle: 'A clear reading, before any introduction.',
    sideText: 'Real photography, an indicative range, and one desk for Morocco and the United Arab Emirates.'
  },
  ar: {
    eyebrow: 'بيع سريع · 30 ثانية',
    before: 'قدّر، اختر،',
    accent: 'فوّض',
    subtitle: 'أربع خطوات. نطاق سوق. تبقى بياناتك مخفية إلى أن تختار وكيلك. المغرب والإمارات العربية المتحدة.',
    corridor: 'المغرب والإمارات العربية المتحدة',
    step: 'الخطوة',
    of: 'من',
    type: 'نوع العقار',
    city: 'المدينة',
    zone: 'الحي',
    villa: 'فيلا',
    apartment: 'شقة',
    penthouse: 'بنتهاوس',
    land: 'أرض',
    riad: 'رياض / عمارة',
    surface: 'المساحة (م²)',
    rooms: 'الغرف',
    amenities: 'المزايا الأساسية',
    pool: 'مسبح',
    garden: 'حديقة',
    view: 'إطلالة بحر / غولف',
    renovated: 'جديد / مرمم',
    estimate: 'نطاق السوق الاسترشادي',
    estimateNote: 'قراءة استرشادية من المساحة والحي والمزايا. ليست خبرة تعاقدية.',
    mode: 'طريقة البيع',
    three: 'استلام 3 عروض من وكالات موثّقة',
    threeHint: 'تختار تيڤيلا ثلاث دور مناسبة لعقارك.',
    off: 'بيع سري خارج السوق',
    offHint: 'لا عرض علني. دائرة ضيقة من مشترين مؤهلين.',
    name: 'الاسم',
    phone: 'واتساب / الهاتف',
    email: 'البريد',
    privacy: 'تبقى بياناتك مخفية إلى أن تختار وكيلك',
    next: 'متابعة',
    back: 'رجوع',
    submit: 'استلام التأكيد',
    sending: 'جارٍ الإرسال…',
    need: 'أكمل هذه الخطوة للمتابعة.',
    contactNeed: 'أدخل اسمك ورقم واتساب أو بريداً.',
    doneEyebrow: 'تأكيد',
    doneTitle: 'طلب',
    doneAccent: 'موثّق',
    doneBody: 'يحضّر كونسيرج تيڤيلا الخطوة التالية: تقدير مجمّع ثم العروض أو القناة السرية حسب اختيارك.',
    nextSteps: 'الخطوات التالية',
    s1: 'مراجعة الملف خلال ساعات عمل قليلة.',
    s2: 'تبقى بياناتك مخفية إلى أن تختار.',
    s3: 'توافق على الوكالة أو القناة السرية قبل أي تواصل.',
    wa: 'مراسلة كونسيرج واتساب',
    waFallback: 'التواصل مع تيڤيلا',
    sideTitle: 'قراءة واضحة قبل أي تواصل.',
    sideText: 'تصوير حقيقي، نطاق استرشادي، ومكتب واحد للمغرب والإمارات العربية المتحدة.'
  }
} as const;

const TYPES: SellerPropertyType[] = ['villa', 'apartment', 'penthouse', 'land', 'riad'];
const AMENITIES: SellerAmenity[] = ['pool', 'garden', 'view', 'renovated'];

export function QuickSellerFunnel({ locale }: { locale: AgencyLocale }) {
  const t = COPY[locale];
  const [step, setStep] = useState(1);
  const [type, setType] = useState<SellerPropertyType | ''>('');
  const [city, setCity] = useState<AgencyCity>('');
  const [catalog, setCatalog] = useState<ZoneMedian[]>([]);
  const [zone, setZone] = useState('');
  useEffect(() => {
    fetch('/api/market-zones')
      .then((res) => res.json())
      .then((payload: { zones?: ZoneMedian[] }) => {
        const rows = payload.zones ?? [];
        setCatalog(rows);
        if (rows[0]) {
          setCity(rows[0].city);
          setZone(rows[0].slug);
        }
      })
      .catch(() => setCatalog([]));
  }, []);
  const [surface, setSurface] = useState('280');
  const [rooms, setRooms] = useState('5');
  const [amenities, setAmenities] = useState<SellerAmenity[]>([]);
  const [mode, setMode] = useState<SaleMode | ''>('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const numberLocale = locale === 'ar' ? 'ar-MA' : locale === 'en' ? 'en-GB' : 'fr-MA';

  const cities = useMemo(() => {
    const seen = new Map<string, ZoneMedian>();
    for (const row of catalog) if (!seen.has(row.city)) seen.set(row.city, row);
    return Array.from(seen.values());
  }, [catalog]);
  const zones = catalog.filter((row) => row.city === city);
  const estimate = useMemo(() => {
    const selected = catalog.find((row) => row.slug === zone);
    const area = Number(surface) || 0;
    if (!selected || area <= 0) return null;
    const mid = Math.round(selected.medianPricePerSqm * area);
    return { low: Math.round(mid * 0.89), high: Math.round(mid * 1.11), mid, currency: selected.currency, zone: selected };
  }, [catalog, zone, surface]);

  const progress = done ? 100 : (step / 4) * 100;
  const waPhone = process.env.NEXT_PUBLIC_WHATSAPP_PHONE?.replace(/[^\d]/g, '') ?? '';
  const cityMarket = cities.find((c) => c.city === city)?.country;
  const marketHint =
    cityMarket === 'AE'
      ? locale === 'ar' ? 'الإمارات العربية المتحدة' : locale === 'en' ? 'United Arab Emirates' : 'Émirats Arabes Unis'
      : locale === 'ar' ? 'المغرب' : locale === 'en' ? 'Morocco' : 'Maroc';

  function clearError() {
    if (error) setError('');
  }

  function changeCity(next: AgencyCity) {
    clearError();
    setCity(next);
    setZone(catalog.find((row) => row.city === next)?.slug ?? '');
  }

  function toggleAmenity(key: SellerAmenity) {
    clearError();
    setAmenities((prev) => (prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key]));
  }

  function canContinue(): boolean {
    if (step === 1) return Boolean(type && city && zone);
    if (step === 2) return Number(surface) >= 20 && Number(rooms) >= 1;
    if (step === 3) return Boolean(mode && estimate);
    return name.trim().length >= 2 && Boolean(phone.trim() || email.trim());
  }

  async function submit() {
    if (!canContinue() || !type || !mode || !estimate) {
      setError(step === 4 ? t.contactNeed : t.need);
      return;
    }
    setError('');
    setBusy(true);
    const zoneName = estimate.zone.name[locale];
    const interest = [
      'Vente express',
      type,
      city,
      zoneName,
      `${surface}m2`,
      `${rooms}p`,
      amenities.join(',') || '—',
      mode,
      `${estimate.low}-${estimate.high} ${estimate.currency}`
    ]
      .join(' · ')
      .slice(0, 600);
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim() || null,
          email: email.trim() || null,
          interest,
          source: 'web'
        })
      });
      if (!res.ok) {
        setError(t.contactNeed);
        return;
      }
      setDone(true);
    } catch {
      setError(t.contactNeed);
    } finally {
      setBusy(false);
    }
  }

  function goNext() {
    if (!canContinue()) {
      setError(t.need);
      return;
    }
    setError('');
    if (step < 4) setStep(step + 1);
    else void submit();
  }

  if (done) {
    const waHref = waPhone ? `https://wa.me/${waPhone}?text=${encodeURIComponent('Tivela — vente express')}` : null;
    return (
      <div className="mx-auto max-w-[1180px] px-4 py-12 pb-28 md:px-8">
        <FadeRise>
          <div className="overflow-hidden rounded-[32px] border border-line bg-white p-8 shadow-lift md:p-12">
            <div className="h-1 w-full overflow-hidden rounded-full bg-canvas">
              <div className="h-1 w-full rounded-full bg-ink" />
            </div>
            <div className="mt-10 flex items-center gap-2 text-yield">
              <Check size={18} />
              <p className="text-sm font-semibold">{t.doneEyebrow}</p>
            </div>
            <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight md:text-5xl">
              {t.doneTitle} <em className="font-editorial text-cobalt">{t.doneAccent}</em>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">{t.doneBody}</p>
            <p className="mt-8 text-xs font-semibold uppercase tracking-[0.14em] text-muted">{t.nextSteps}</p>
            <ol className="mt-3 space-y-2 text-sm leading-6">
              <li>1. {t.s1}</li>
              <li>2. {t.s2}</li>
              <li>3. {t.s3}</li>
            </ol>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              {waHref ? (
                <a href={waHref} className="btn-primary" target="_blank" rel="noreferrer">
                  {t.wa}
                </a>
              ) : null}
              <a href={`/${locale}/contact`} className={waHref ? 'btn-secondary' : 'btn-primary'}>
                {t.waFallback}
              </a>
            </div>
          </div>
        </FadeRise>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1180px] px-4 py-8 pb-28 md:px-8 md:py-12">
      <div className="grid items-start gap-8 lg:grid-cols-[0.92fr_1.08fr]">
        <FadeRise>
          <div className="overflow-hidden rounded-[32px] border border-white/70 bg-[linear-gradient(180deg,#f7f4ee_0%,#ffffff_55%,#eef2ff_100%)] p-6 shadow-card md:p-8">
            <span className="pill-peach">{t.eyebrow}</span>
            <h1 className={`mt-5 font-display text-[clamp(2.1rem,4.4vw,3.6rem)] font-semibold tracking-tight ${locale === 'ar' ? 'leading-[1.35]' : 'leading-[1.05]'}`}>
              {t.before} <em className="font-editorial text-cobalt">{t.accent}</em>
            </h1>
            <p className="mt-4 text-sm leading-7 text-muted">{t.subtitle}</p>
            <div className="relative mt-8 overflow-hidden rounded-[28px]">
              <div className="relative h-56 w-full md:h-72">
                <Image src="/media/editorial/villa-horizon.webp" alt="" fill sizes="100vw" placeholder="blur" blurDataURL={IVORY_BLUR} className="object-cover" />
              </div>
              <span className="glass absolute start-4 top-4 rounded-full px-3 py-1 text-[11px] font-semibold">{t.corridor}</span>
            </div>
            <p className="mt-6 text-lg font-semibold">{t.sideTitle}</p>
            <p className="mt-2 text-sm leading-7 text-muted">{t.sideText}</p>
          </div>
        </FadeRise>

        <FadeRise delay={0.08}>
          <div className="rounded-[32px] border border-line bg-white p-6 shadow-card md:p-8">
            <div className="flex items-center justify-between text-xs text-muted">
              <span>
                {t.step} {step} {t.of} 4
              </span>
              <span className="tabular-nums">
                <AnimatedCounter value={Math.round(progress)} locale={numberLocale} suffix="%" grouping={false} />
              </span>
            </div>
            <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-canvas">
              <motion.div className="h-1 rounded-full bg-ink" animate={{ width: `${progress}%` }} transition={{ duration: 0.35, ease: 'easeOut' }} />
            </div>

            <div className="relative mt-8 min-h-[340px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                >
                  {step === 1 ? (
                    <div className="space-y-5">
                      <fieldset>
                        <legend className="field-label">{t.type}</legend>
                        <div className="grid grid-cols-2 gap-2">
                          {TYPES.map((key) => (
                            <Choice
                              key={key}
                              active={type === key}
                              onClick={() => {
                                clearError();
                                setType(key);
                              }}
                              label={t[key]}
                            />
                          ))}
                        </div>
                      </fieldset>
                      <label className="block">
                        <span className="field-label">{t.city}</span>
                        <select className="input" value={city} onChange={(e) => changeCity(e.target.value as AgencyCity)}>
                          {cities.map((c) => (
                            <option key={c.city} value={c.city}>
                              {c.cityLabel[locale]}
                            </option>
                          ))}
                        </select>
                        <p className="mt-2 text-xs text-muted">{marketHint}</p>
                      </label>
                      <label className="block">
                        <span className="field-label">{t.zone}</span>
                        <select
                          className="input"
                          value={zone}
                          onChange={(e) => {
                            clearError();
                            setZone(e.target.value);
                          }}
                        >
                          {zones.map((z) => (
                            <option key={z.slug} value={z.slug}>
                              {z.name[locale]}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  ) : null}

                  {step === 2 ? (
                    <div className="space-y-5">
                      <label className="block">
                        <span className="field-label">{t.surface}</span>
                        <input
                          className="input"
                          inputMode="numeric"
                          value={surface}
                          onChange={(e) => {
                            clearError();
                            setSurface(e.target.value);
                          }}
                        />
                      </label>
                      <label className="block">
                        <span className="field-label">{t.rooms}</span>
                        <input
                          className="input"
                          inputMode="numeric"
                          value={rooms}
                          onChange={(e) => {
                            clearError();
                            setRooms(e.target.value);
                          }}
                        />
                      </label>
                      <fieldset>
                        <legend className="field-label">{t.amenities}</legend>
                        <div className="grid grid-cols-2 gap-2">
                          {AMENITIES.map((key) => (
                            <Choice key={key} active={amenities.includes(key)} onClick={() => toggleAmenity(key)} label={t[key]} />
                          ))}
                        </div>
                      </fieldset>
                    </div>
                  ) : null}

                  {step === 3 ? (
                    <div className="space-y-5">
                      <div className="rounded-[24px] border border-line bg-canvas p-5">
                        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{t.estimate}</p>
                        {estimate ? (
                          <p className="mt-3 font-display text-2xl font-semibold tracking-tight md:text-3xl">
                            <AnimatedCounter value={estimate.low} locale={numberLocale} /> {estimate.currency}
                            <span className="mx-2 text-muted">—</span>
                            <AnimatedCounter value={estimate.high} locale={numberLocale} /> {estimate.currency}
                          </p>
                        ) : null}
                        <p className="mt-3 text-xs leading-relaxed text-muted">{t.estimateNote}</p>
                        {estimate ? (
                          <p className="sr-only">
                            {formatMoney(estimate.low, estimate.currency, locale)} — {formatMoney(estimate.high, estimate.currency, locale)}
                          </p>
                        ) : null}
                      </div>
                      <fieldset>
                        <legend className="field-label">{t.mode}</legend>
                        <div className="space-y-2">
                          <ModeCard
                            active={mode === 'three_offers'}
                            title={t.three}
                            hint={t.threeHint}
                            onClick={() => {
                              clearError();
                              setMode('three_offers');
                            }}
                          />
                          <ModeCard
                            active={mode === 'off_market'}
                            title={t.off}
                            hint={t.offHint}
                            onClick={() => {
                              clearError();
                              setMode('off_market');
                            }}
                          />
                        </div>
                      </fieldset>
                    </div>
                  ) : null}

                  {step === 4 ? (
                    <div className="space-y-4">
                      <div className="flex items-start gap-2 rounded-[20px] border border-[#E4D7C3] bg-[#F6F1E8] px-4 py-3 text-xs leading-relaxed">
                        <Shield size={14} className="mt-0.5 shrink-0" />
                        <span>{t.privacy}</span>
                      </div>
                      <input
                        className="input"
                        value={name}
                        onChange={(e) => {
                          clearError();
                          setName(e.target.value);
                        }}
                        placeholder={t.name}
                        autoComplete="name"
                      />
                      <input
                        className="input"
                        value={phone}
                        onChange={(e) => {
                          clearError();
                          setPhone(e.target.value);
                        }}
                        placeholder={t.phone}
                        autoComplete="tel"
                      />
                      <input
                        className="input"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          clearError();
                          setEmail(e.target.value);
                        }}
                        placeholder={t.email}
                        autoComplete="email"
                      />
                    </div>
                  ) : null}
                </motion.div>
              </AnimatePresence>
            </div>

            {error ? <p className="mt-4 text-xs text-red-700">{error}</p> : null}

            <div className="mt-8 flex gap-3 pe-16 md:pe-0">
              {step > 1 ? (
                <MagneticButton
                  type="button"
                  className="!border-line bg-[#F6F1E8] !tracking-normal text-ink"
                  onClick={() => {
                    setError('');
                    setStep(step - 1);
                  }}
                >
                  {t.back}
                </MagneticButton>
              ) : null}
              <MagneticButton
                type="button"
                className="!flex-1 !border-transparent bg-ink !tracking-normal text-white disabled:opacity-50"
                onClick={goNext}
                disabled={busy}
              >
                {step < 4 ? t.next : busy ? t.sending : t.submit}
              </MagneticButton>
            </div>
          </div>
        </FadeRise>
      </div>
    </div>
  );
}

function Choice({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-[18px] border px-3 py-3 text-start text-sm font-medium transition ${
        active ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:border-ink/40'
      }`}
    >
      {label}
    </button>
  );
}

function ModeCard({
  active,
  title,
  hint,
  onClick
}: {
  active: boolean;
  title: string;
  hint: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full rounded-[24px] border p-4 text-start transition ${
        active ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:border-ink/40'
      }`}
    >
      <p className="text-sm font-semibold">{title}</p>
      <p className={`mt-1 text-xs leading-5 ${active ? 'text-white/75' : 'text-muted'}`}>{hint}</p>
    </button>
  );
}
