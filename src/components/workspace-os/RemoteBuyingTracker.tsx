'use client';

import { useEffect, useState } from 'react';
import { SegmentedProgress } from './charts';

const STEPS = {
  fr: [
    { id: 'offer', label: 'Offre écrite', docs: 'Offre, pièce d’identité, preuve de fonds' },
    { id: 'diligence', label: 'Vérification du bien', docs: 'Titre déclaré, charges, visite filmée' },
    { id: 'compromis', label: 'Compromis', docs: 'Compromis signé, séquestre traçable' },
    { id: 'finance', label: 'Financement / change', docs: 'Accord banque, règles de rapatriement' },
    { id: 'deed', label: 'Acte', docs: 'Acte notarié ou transfert DLD / ADM' },
    { id: 'keys', label: 'Remise des clés', docs: 'PV de remise, compteurs, assurance' }
  ],
  en: [
    { id: 'offer', label: 'Written offer', docs: 'Offer, ID, proof of funds' },
    { id: 'diligence', label: 'Property checks', docs: 'Declared title, charges, filmed viewing' },
    { id: 'compromis', label: 'Preliminary contract', docs: 'Signed contract, traceable escrow' },
    { id: 'finance', label: 'Finance / FX', docs: 'Bank approval, repatriation rules' },
    { id: 'deed', label: 'Deed', docs: 'Notarial deed or DLD / ADM transfer' },
    { id: 'keys', label: 'Keys', docs: 'Handover note, meters, insurance' }
  ],
  ar: [
    { id: 'offer', label: 'عرض مكتوب', docs: 'العرض والهوية وإثبات الأموال' },
    { id: 'diligence', label: 'فحص العقار', docs: 'الرسم المعلن والتحملات وزيارة مصورة' },
    { id: 'compromis', label: 'وعد بالبيع', docs: 'وعد موقع وضمان قابل للتتبع' },
    { id: 'finance', label: 'تمويل / صرف', docs: 'موافقة البنك وقواعد التحويل' },
    { id: 'deed', label: 'العقد', docs: 'عقد موثق أو نقل دائرة الأراضي' },
    { id: 'keys', label: 'المفاتيح', docs: 'محضر التسليم والعدادات والتأمين' }
  ]
} as const;

const KEY = 'tivela-remote-buy';

interface TrackerState {
  done: Record<string, boolean>;
  deadlines: Record<string, string>;
}

export function RemoteBuyingTracker({ locale }: { locale: string }) {
  const lang = locale === 'en' || locale === 'ar' ? locale : 'fr';
  const steps = STEPS[lang];
  const [state, setState] = useState<TrackerState>({ done: {}, deadlines: {} });

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as TrackerState;
      if (parsed && typeof parsed === 'object') setState({ done: parsed.done ?? {}, deadlines: parsed.deadlines ?? {} });
    } catch {
      /* local draft */
    }
  }, []);

  function persist(next: TrackerState) {
    setState(next);
    window.localStorage.setItem(KEY, JSON.stringify(next));
  }

  const doneCount = steps.filter((step) => state.done[step.id]).length;

  return (
    <section className="tivela-os-panel">
      <h2 className="tivela-os-bento-title">{lang === 'en' ? 'Offer to keys' : 'Offre → clés'}</h2>
      <SegmentedProgress filled={doneCount} total={steps.length} tone="green" />
      <ol style={{ listStyle: 'none', margin: '12px 0 0', padding: 0 }}>
        {steps.map((step, index) => (
          <li key={step.id} className="tivela-os-check" style={{ alignItems: 'center' }}>
            <button
              type="button"
              className={`tivela-os-chip${state.done[step.id] ? ' tivela-os-chip-green' : ''}`}
              onClick={() => persist({ ...state, done: { ...state.done, [step.id]: !state.done[step.id] } })}
            >
              {index + 1}
            </button>
            <div style={{ flex: 1 }}>
              <strong>{step.label}</strong>
              <p className="tivela-os-lead" style={{ margin: '2px 0 0' }}>
                {step.docs}
              </p>
            </div>
            <input
              className="tivela-os-input"
              style={{ width: 150 }}
              type="date"
              value={state.deadlines[step.id] ?? ''}
              onChange={(e) => persist({ ...state, deadlines: { ...state.deadlines, [step.id]: e.target.value } })}
              aria-label={step.label}
            />
          </li>
        ))}
      </ol>
    </section>
  );
}
