'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Shield } from 'lucide-react';
import type { PublicAgency } from '@/lib/types';
import { AnimatedCounter, FadeRise, MagneticButton } from '@/components/motion';

/** Zone de marché réelle (market_zones Supabase), mappée côté serveur. */
export interface FunnelZone {
  slug: string;
  city: string;
  country: 'MA' | 'AE';
  name: { fr: string; en: string; ar: string };
  cityLabel: { fr: string; en: string; ar: string };
  /** Médiane de marché agrégée dans la devise du marché — 0 si absente. */
  medianPricePerSqm: number;
  currency: 'MAD' | 'AED';
}

type SellerPropertyType = 'villa' | 'apartment' | 'penthouse' | 'land' | 'riad';
type SellerAmenity = 'pool' | 'garden' | 'view' | 'renovated';
type SaleMode = 'three_offers' | 'off_market';
type FunnelLocale = 'fr' | 'en' | 'ar';

const COPY = {
  fr: {
    eyebrow: 'Vente express · 30 secondes',
    before: 'Estimez, choisissez,',
    accent: 'confiez',
    subtitle: 'Quatre étapes. Une lecture de marché fondée sur les médianes de zones réelles. Vos coordonnées restent masquées jusqu’à ce que vous choisissiez. Maroc & Émirats Arabes Unis.',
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
    median: 'Médiane de zone',
    estimate: 'Lecture de marché indicative',
    estimateNote:
      'Fourchette mécanique ±8 % autour de la médiane de zone publiée par Tivela (agrégats de marché anonymisés). Ce n’est ni une expertise, ni un prix de réserve.',
    estimateUnavailable: 'Aucune médiane publiée pour cette zone — la lecture de marché s’affichera dès que les données de zone seront disponibles.',
    mode: 'Mode de vente',
    three: 'Recevoir des propositions d’agences vérifiées',
    threeHint: 'Tivela sélectionne des maisons vérifiées adaptées à votre bien.',
    threeDirect: 'Être accompagné par Tivela',
    threeDirectHint: 'Le réseau d’agences vérifiées s’ouvre par invitation — un concierge Tivela conduit votre dossier directement.',
    off: 'Vente Off-Market confidentielle',
    offHint: 'Aucun affichage public. Un cercle restreint d’acheteurs qualifiés.',
    name: 'Nom',
    phone: 'WhatsApp / téléphone',
    email: 'Email',
    privacy: 'Vos coordonnées restent masquées jusqu’à ce que vous validiez la suite',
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
    sideText: 'Médianes de zones réelles, fourchette transparente, et un desk unique pour le Maroc et les Émirats Arabes Unis.'
  },
  en: {
    eyebrow: 'Express sale · 30 seconds',
    before: 'Estimate, choose,',
    accent: 'entrust',
    subtitle: 'Four steps. A market reading grounded in real zone medians. Your details stay hidden until you choose. Morocco & United Arab Emirates.',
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
    median: 'Zone median',
    estimate: 'Indicative market reading',
    estimateNote:
      'Mechanical ±8% band around Tivela’s published zone median (anonymised market aggregates). This is neither a survey nor a reserve price.',
    estimateUnavailable: 'No median published for this zone — the market reading will appear once zone data is available.',
    mode: 'Sale mode',
    three: 'Receive proposals from verified agencies',
    threeHint: 'Tivela selects verified houses suited to your property.',
    threeDirect: 'Be guided by Tivela',
    threeDirectHint: 'The verified-agency network opens by invitation — a Tivela concierge runs your file directly.',
    off: 'Confidential off-market sale',
    offHint: 'No public listing. A tight circle of qualified buyers.',
    name: 'Name',
    phone: 'WhatsApp / phone',
    email: 'Email',
    privacy: 'Your details stay hidden until you approve the next step',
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
    sideText: 'Real zone medians, a transparent band, and one desk for Morocco and the United Arab Emirates.'
  },
  ar: {
    eyebrow: 'بيع سريع · 30 ثانية',
    before: 'قدّر، اختر،',
    accent: 'فوّض',
    subtitle: 'أربع خطوات. قراءة سوق مبنية على وسائط مناطق حقيقية. تبقى بياناتك مخفية إلى أن تختار. المغرب والإمارات العربية المتحدة.',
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
    median: 'وسيط المنطقة',
    estimate: 'قراءة سوق استرشادية',
    estimateNote:
      'نطاق ميكانيكي ±8٪ حول وسيط المنطقة المنشور من تيڤيلا (تجميعات سوق مجهولة الهوية). ليست خبرة ولا سعر حجز.',
    estimateUnavailable: 'لا وسيط منشور لهذه المنطقة — ستظهر قراءة السوق عند توفر بيانات المنطقة.',
    mode: 'طريقة البيع',
    three: 'استلام عروض من وكالات موثّقة',
    threeHint: 'تختار تيڤيلا دوراً موثّقة مناسبة لعقارك.',
    threeDirect: 'بمرافقة تيڤيلا',
    threeDirectHint: 'تُفتح شبكة الوكالات الموثّقة بالدعوة — كونسيرج تيڤيلا يقود ملفك مباشرة.',
    off: 'بيع سري خارج السوق',
    offHint: 'لا عرض علني. دائرة ضيقة من مشترين مؤهلين.',
    name: 'الاسم',
    phone: 'واتساب / الهاتف',
    email: 'البريد',
    privacy: 'تبقى بياناتك مخفية إلى أن توافق على الخطوة التالية',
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
    sideText: 'وسائط مناطق حقيقية ونطاق شفاف ومكتب واحد للمغرب والإمارات العربية المتحدة.'
  }
} as const;

const TYPES: SellerPropertyType[] = ['villa', 'apartment', 'penthouse', 'land', 'riad'];
const AMENITIES: SellerAmenity[] = ['pool', 'garden', 'view', 'renovated'];

/** ±8 % mécanique autour de la médiane réelle — affichée comme telle. */
const RANGE_SPREAD = 0.08;

interface MarketReading {
  zone: FunnelZone;
  medianTotal: number;
  low: number;
  high: number;
  currency: 'MAD' | 'AED';
}

export function QuickSellerFunnel({
  locale,
  zones,
  agencies
}: {
  locale: FunnelLocale;
  /** Zones de marché réelles (market_zones), passées par la page serveur. */
  zones: FunnelZone[];
  /** Agences réelles vérifiées (getAgencies) — vide aujourd'hui. */
  agencies: PublicAgency[];
}) {
  const t = COPY[locale];
  const [step, setStep] = useState(1);
  const [type, setType] = useState<SellerPropertyType | ''>('');
  const [city, setCity] = useState(zones[0]?.city ?? '');
  const [zone, setZone] = useState(zones[0]?.slug ?? '');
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
    const seen: string[] = [];
    for (const zoneItem of zones) {
      if (!seen.includes(zoneItem.city)) seen.push(zoneItem.city);
    }
    return seen;
  }, [zones]);

  const cityZones = useMemo(() => zones.filter((z) => z.city === city), [zones, city]);
  const activeZone = useMemo(() => cityZones.find((z) => z.slug === zone) ?? cityZones[0], [cityZones, zone]);
  const hasAgencies = agencies.length > 0;

  const reading = useMemo<MarketReading | null>(() => {
    if (!activeZone || !activeZone.medianPricePerSqm) return null;
    const surfaceValue = Number(surface) || 0;
    if (surfaceValue <= 0) return null;
    const medianTotal = activeZone.medianPricePerSqm * surfaceValue;
    return {
      zone: activeZone,
      medianTotal,
      low: Math.round((medianTotal * (1 - RANGE_SPREAD)) / 1000) * 1000,
      high: Math.round((medianTotal * (1 + RANGE_SPREAD)) / 1000) * 1000,
      currency: activeZone.currency
    };
  }, [activeZone, surface]);

  const progress = done ? 100 : (step / 4) * 100;
  const waPhone = process.env.NEXT_PUBLIC_WHATSAPP_PHONE?.replace(/[^\d]/g, '') ?? '';
  const marketHint =
    activeZone?.country === 'AE'
      ? locale === 'ar' ? 'الإمارات العربية المتحدة' : locale === 'en' ? 'United Arab Emirates' : 'Émirats Arabes Unis'
      : locale === 'ar' ? 'المغرب' : locale === 'en' ? 'Morocco' : 'Maroc';

  function clearError() {
    if (error) setError('');
  }

  function changeCity(next: string) {
    clearError();
    setCity(next);
    const firstZone = zones.find((z) => z.city === next)?.slug ?? '';
    setZone(firstZone);
  }

  function toggleAmenity(key: SellerAmenity) {
    clearError();
    setAmenities((prev) => (prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key]));
  }

  function canContinue(): boolean {
    if (step === 1) return Boolean(type && city && zone);
    if (step === 2) return Number(surface) >= 20 && Number(rooms) >= 1;
    if (step === 3) return Boolean(mode);
    return name.trim().length >= 2 && Boolean(phone.trim() || email.trim());
  }

  async function submit() {
    if (!canContinue() || !type || !mode) {
      setError(step === 4 ? t.contactNeed : t.need);
      return;
    }
    setError('');
    setBusy(true);
    const zoneName = activeZone ? activeZone.name[locale] : zone;
    const rangeLabel = reading
      ? `${reading.low}-${reading.high} ${reading.currency}`
      : activeZone?.medianPricePerSqm
        ? `médiane/m² ${activeZone.medianPricePerSqm} ${activeZone.currency}`
        : 'médiane indisponible';
    const routedTo = mode === 'three_offers' && !hasAgencies ? 'direct-tivela' : mode;
    const interest = [
      'Vente express',
      type,
      city,
      zoneName,
      `${surface}m2`,
      `${rooms}p`,
      amenities.join(',') || '—',
      routedTo,
      rangeLabel
    ]
      .join(' · ')
      .slice(0, 600);
    try {
      await fetch('/api/leads', {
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
    } catch {
      /* écran de confirmation même si l’endpoint est indisponible */
    } finally {
      setBusy(false);
      setDone(true);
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
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/media/editorial/villa-horizon.jpg" alt="" className="h-56 w-full object-cover md:h-72" />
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
                        <select className="input" value={city} onChange={(e) => changeCity(e.target.value)}>
                          {cities.map((citySlug) => {
                            const label = zones.find((z) => z.city === citySlug)?.cityLabel[locale] ?? citySlug;
                            return (
                              <option key={citySlug} value={citySlug}>
                                {label}
                              </option>
                            );
                          })}
                        </select>
                        <p className="mt-2 text-xs text-muted">{marketHint}</p>
                      </label>
                      <label className="block">
                        <span className="field-label">{t.zone}</span>
                        <select
                          className="input"
                          value={activeZone?.slug ?? ''}
                          onChange={(e) => {
                            clearError();
                            setZone(e.target.value);
                          }}
                        >
                          {cityZones.map((z) => (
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
                        {activeZone ? (
                          <p className="mt-2 text-xs text-muted">
                            {activeZone.name[locale]} · {t.median}{' '}
                            <span className="font-semibold tabular-nums text-ink" dir="ltr">
                              {new Intl.NumberFormat(numberLocale).format(activeZone.medianPricePerSqm)} {activeZone.currency}/m²
                            </span>
                          </p>
                        ) : null}
                        {reading ? (
                          <p className="mt-3 font-display text-2xl font-semibold tracking-tight md:text-3xl" dir="ltr">
                            <AnimatedCounter value={reading.low} locale={numberLocale} /> {reading.currency}
                            <span className="mx-2 text-muted">—</span>
                            <AnimatedCounter value={reading.high} locale={numberLocale} /> {reading.currency}
                          </p>
                        ) : (
                          <p className="mt-3 text-sm leading-6 text-muted">{t.estimateUnavailable}</p>
                        )}
                        <p className="mt-3 text-xs leading-relaxed text-muted">{t.estimateNote}</p>
                      </div>
                      <fieldset>
                        <legend className="field-label">{t.mode}</legend>
                        <div className="space-y-2">
                          <ModeCard
                            active={mode === 'three_offers'}
                            title={hasAgencies ? t.three : t.threeDirect}
                            hint={hasAgencies ? t.threeHint : t.threeDirectHint}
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
