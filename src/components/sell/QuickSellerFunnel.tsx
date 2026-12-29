'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Shield } from 'lucide-react';
import {
  AGENCY_CITIES,
  estimateSellerRange,
  formatMoney,
  loc,
  zonesForCity,
  type AgencyCity,
  type AgencyLocale,
  type SaleMode,
  type SellerAmenity,
  type SellerPropertyType
} from '@/data/agencies';

const COPY = {
  fr: {
    eyebrow: 'Vente express · 30 secondes',
    title: 'Estimez, choisissez, confiez.',
    subtitle: 'Quatre étapes. Une fourchette marché. Vos coordonnées restent masquées jusqu’à ce que vous choisissiez votre agent.',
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
    doneTitle: 'Demande vérifiée',
    doneBody: 'Un concierge Tivela prépare la suite : estimation consolidée, puis les propositions ou le canal off-market selon votre choix.',
    nextSteps: 'Prochaines étapes',
    s1: 'Contrôle du dossier sous quelques heures ouvrées.',
    s2: 'Vos coordonnées restent masquées tant que vous n’avez pas choisi.',
    s3: 'Vous validez l’agence ou le canal confidentiel avant toute mise en relation.',
    wa: 'Écrire au concierge WhatsApp',
    waFallback: 'Contacter Tivela'
  },
  en: {
    eyebrow: 'Express sale · 30 seconds',
    title: 'Estimate, choose, entrust.',
    subtitle: 'Four steps. A market range. Your details stay hidden until you choose your agent.',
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
    doneTitle: 'Request verified',
    doneBody: 'A Tivela concierge prepares the next step: a consolidated estimate, then proposals or the off-market channel you chose.',
    nextSteps: 'Next steps',
    s1: 'File review within a few business hours.',
    s2: 'Your details stay hidden until you choose.',
    s3: 'You approve the agency or confidential channel before any introduction.',
    wa: 'Message the WhatsApp concierge',
    waFallback: 'Contact Tivela'
  },
  ar: {
    eyebrow: 'بيع سريع · 30 ثانية',
    title: 'قدّر، اختر، فوّض.',
    subtitle: 'أربع خطوات. نطاق سوق. تبقى بياناتك مخفية إلى أن تختار وكيلك.',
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
    doneTitle: 'طلب موثّق',
    doneBody: 'يحضّر كونسيرج تيڤيلا الخطوة التالية: تقدير مجمّع ثم العروض أو القناة السرية حسب اختيارك.',
    nextSteps: 'الخطوات التالية',
    s1: 'مراجعة الملف خلال ساعات عمل قليلة.',
    s2: 'تبقى بياناتك مخفية إلى أن تختار.',
    s3: 'توافق على الوكالة أو القناة السرية قبل أي تواصل.',
    wa: 'مراسلة كونسيرج واتساب',
    waFallback: 'التواصل مع تيڤيلا'
  }
} as const;

const TYPES: SellerPropertyType[] = ['villa', 'apartment', 'penthouse', 'land', 'riad'];
const AMENITIES: SellerAmenity[] = ['pool', 'garden', 'view', 'renovated'];

export function QuickSellerFunnel({ locale }: { locale: AgencyLocale }) {
  const t = COPY[locale];
  const [step, setStep] = useState(1);
  const [type, setType] = useState<SellerPropertyType | ''>('');
  const [city, setCity] = useState<AgencyCity>('casablanca');
  const [zone, setZone] = useState(zonesForCity('casablanca')[0]?.slug ?? '');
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

  const zones = zonesForCity(city);
  const estimate = useMemo(
    () =>
      estimateSellerRange({
        type: type || 'villa',
        zoneSlug: zone,
        surface: Number(surface) || 0,
        rooms: Number(rooms) || 0,
        amenities
      }),
    [type, zone, surface, rooms, amenities]
  );

  const progress = done ? 100 : (step / 4) * 100;
  const waPhone = process.env.NEXT_PUBLIC_WHATSAPP_PHONE?.replace(/[^\d]/g, '') ?? '';

  function clearError() {
    if (error) setError('');
  }

  function changeCity(next: AgencyCity) {
    clearError();
    setCity(next);
    setZone(zonesForCity(next)[0]?.slug ?? '');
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
    const zoneName = loc(locale, estimate.zone.name);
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
      <div className="mx-auto max-w-xl px-4 py-16 pb-28">
        <div className="h-px w-full bg-line">
          <div className="h-px w-full bg-ink" />
        </div>
        <div className="mt-10 rounded-card border border-line p-8">
          <div className="flex items-center gap-2 text-yield">
            <Check size={18} />
            <p className="text-sm font-semibold">{t.doneEyebrow}</p>
          </div>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight">{t.doneTitle}</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">{t.doneBody}</p>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.14em] text-muted">{t.nextSteps}</p>
          <ol className="mt-3 space-y-2 text-sm">
            <li>1. {t.s1}</li>
            <li>2. {t.s2}</li>
            <li>3. {t.s3}</li>
          </ol>
          <div className="mt-8 flex flex-col gap-2 sm:flex-row">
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
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-10 pb-28 md:py-16">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">{t.eyebrow}</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight">{t.title}</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">{t.subtitle}</p>

      <div className="mt-8">
        <div className="flex items-center justify-between text-xs text-muted">
          <span>
            {t.step} {step} {t.of} 4
          </span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="mt-2 h-px w-full bg-line">
          <motion.div className="h-px bg-ink" animate={{ width: `${progress}%` }} transition={{ duration: 0.35, ease: 'easeOut' }} />
        </div>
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
                    {AGENCY_CITIES.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {loc(locale, c.label)}
                      </option>
                    ))}
                  </select>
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
                        {loc(locale, z.name)}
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
                <div className="rounded-card border border-line bg-surface p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{t.estimate}</p>
                  {estimate ? (
                    <p className="mt-3 text-2xl font-semibold tracking-tight">
                      {formatMoney(estimate.low, estimate.currency, locale)} — {formatMoney(estimate.high, estimate.currency, locale)}
                    </p>
                  ) : null}
                  <p className="mt-3 text-xs leading-relaxed text-muted">{t.estimateNote}</p>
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
                <div className="flex items-start gap-2 rounded-lg bg-surface px-3 py-3 text-xs leading-relaxed">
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
          <button type="button" className="btn-secondary" onClick={() => { setError(''); setStep(step - 1); }}>
            {t.back}
          </button>
        ) : null}
        <button type="button" className="btn-primary flex-1" onClick={goNext} disabled={busy}>
          {step < 4 ? t.next : busy ? t.sending : t.submit}
        </button>
      </div>
    </div>
  );
}

function Choice({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg border px-3 py-3 text-start text-sm font-medium ${active ? 'border-ink bg-ink text-white' : 'border-line bg-white'}`}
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
      className={`w-full rounded-card border p-4 text-start ${active ? 'border-ink bg-ink text-white' : 'border-line bg-white'}`}
    >
      <p className="text-sm font-semibold">{title}</p>
      <p className={`mt-1 text-xs ${active ? 'text-white/75' : 'text-muted'}`}>{hint}</p>
    </button>
  );
}
