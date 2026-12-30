'use client';

import { useEffect, useState } from 'react';
import { MOROCCO_FEE_LINES } from '@/components/workspace-os/market-context';

const STEPS = {
  fr: [
    'Cadrer le budget total, frais compris',
    'Vérifier l’annonce et qui la publie',
    'Comparer au micro-marché, pas à la moyenne de ville',
    'Instruire le bien et le promoteur',
    'Organiser une visite à distance avec un plan écrit',
    'Ne rien verser avant un compromis écrit',
    'Acte, paiement traçable, immatriculation'
  ],
  en: [
    'Frame the total budget, fees included',
    'Verify the listing and its publisher',
    'Compare with the micro-market, not the city average',
    'Investigate the property and the developer',
    'Plan a remote viewing with a written checklist',
    'Pay nothing before a written preliminary contract',
    'Deed, traceable payment, registration'
  ],
  ar: [
    'تحديد الميزانية الإجمالية مع الرسوم',
    'التحقق من الإعلان ومن ينشره',
    'المقارنة مع السوق الجزئي لا متوسط المدينة',
    'فحص العقار والمطوّر',
    'تنظيم زيارة عن بعد بخطة مكتوبة',
    'عدم الدفع قبل وعد مكتوب',
    'العقد والدفع القابل للتتبع والتسجيل'
  ]
} as const;

const PIPELINE = {
  fr: ['Enregistré', 'Présélection', 'Visite demandée', 'Due diligence', 'Offre', 'Terminé'],
  en: ['Saved', 'Shortlisted', 'Viewing requested', 'Due diligence', 'Offer', 'Completed'],
  ar: ['محفوظ', 'قائمة قصيرة', 'زيارة مطلوبة', 'تحقق', 'عرض', 'مكتمل']
} as const;

const KEY = 'tivela-buyer-protocol';
const PIPE_KEY = 'tivela-buyer-pipeline';

export function BuyerProtocol({ locale, askingPrice }: { locale: string; askingPrice: number | null }) {
  const lang = locale === 'en' || locale === 'ar' ? locale : 'fr';
  const [done, setDone] = useState<boolean[]>(() => STEPS[lang].map(() => false));
  const [stage, setStage] = useState(0);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) setDone(STEPS[lang].map((_, i) => Boolean(parsed[i])));
      }
      const pipe = window.localStorage.getItem(PIPE_KEY);
      if (pipe) setStage(Math.min(5, Math.max(0, Number(pipe) || 0)));
    } catch {
      /* local only */
    }
  }, [lang]);

  function toggle(index: number) {
    setDone((prev) => {
      const next = prev.map((value, i) => (i === index ? !value : value));
      window.localStorage.setItem(KEY, JSON.stringify(next));
      return next;
    });
  }

  function move(next: number) {
    setStage(next);
    window.localStorage.setItem(PIPE_KEY, String(next));
  }

  const fees = askingPrice
    ? MOROCCO_FEE_LINES.map((line) => ({ ...line, amount: Math.round(askingPrice * line.rate) }))
    : [];
  const totalFees = fees.reduce((sum, line) => sum + line.amount, 0);

  return (
    <div className="tivela-os-grid" style={{ gridTemplateColumns: '1.1fr 0.9fr' }}>
      <section className="tivela-os-panel">
        <p className="tivela-os-kicker">{lang === 'en' ? 'Remote purchase protocol' : lang === 'ar' ? 'بروتوكول الشراء عن بعد' : 'Protocole d’achat à distance'}</p>
        <h2 className="tivela-os-title" style={{ fontSize: 26 }}>
          {lang === 'en' ? 'Seven steps, stored on this device' : lang === 'ar' ? 'سبع خطوات محفوظة على هذا الجهاز' : 'Sept étapes, enregistrées sur cet appareil'}
        </h2>
        <p className="tivela-os-lead">
          {lang === 'en'
            ? 'Draft checklist only — not a legal opinion. A declared title is not proof; confirm with ANCFCC or the UAE land authority.'
            : lang === 'ar'
              ? 'مسودة محلية فقط — ليست رأياً قانونياً. الصفة المعلنة ليست إثباتاً.'
              : 'Brouillon local uniquement — pas un avis juridique. Un titre déclaré n’est pas une preuve : confirmer auprès de l’ANCFCC ou de l’autorité foncière de l’émirat.'}
        </p>
        <ol style={{ margin: '12px 0 0', padding: 0, listStyle: 'none' }}>
          {STEPS[lang].map((label, index) => (
            <li key={label}>
              <button type="button" className="tivela-os-check" onClick={() => toggle(index)} style={{ width: '100%', background: 'transparent', border: 0, textAlign: 'start', cursor: 'pointer' }}>
                <span className={`tivela-os-chip${done[index] ? ' tivela-os-chip-green' : ''}`}>{index + 1}</span>
                <span>{label}</span>
              </button>
            </li>
          ))}
        </ol>
      </section>
      <section className="tivela-os-panel">
        <p className="tivela-os-kicker">Pipeline</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
          {PIPELINE[lang].map((label, index) => (
            <button key={label} type="button" className={`tivela-os-btn ${stage === index ? 'tivela-os-btn-ink' : 'tivela-os-btn-ghost'}`} onClick={() => move(index)}>
              {label}
            </button>
          ))}
        </div>
        <p className="tivela-os-lead">
          {lang === 'en' ? 'Local draft pipeline. It is not synced to a server.' : 'Pipeline brouillon local. Il n’est pas synchronisé serveur.'}
        </p>
        {askingPrice ? (
          <dl style={{ marginTop: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <dt>Prix affiché</dt>
              <dd>{askingPrice.toLocaleString()} MAD</dd>
            </div>
            {fees.map((line) => (
              <div key={line.id} style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--os-muted)' }}>
                <dt>
                  {line.label[lang]} · {(line.rate * 100).toFixed(1)}%
                </dt>
                <dd>{line.amount.toLocaleString()}</dd>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, marginTop: 8 }}>
              <dt>Budget total indicatif</dt>
              <dd>{(askingPrice + totalFees).toLocaleString()} MAD</dd>
            </div>
          </dl>
        ) : (
          <p className="tivela-os-lead">Aucun bien réel sélectionné — le budget total s’affichera dès qu’une annonce du catalogue est ouverte.</p>
        )}
      </section>
    </div>
  );
}
