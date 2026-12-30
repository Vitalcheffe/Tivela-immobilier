'use client';

import { useState } from 'react';
import { TivelaLogo } from '@/components/brand/TivelaLogo';

type Locale = 'fr' | 'en' | 'ar';

const COPY = {
  fr: {
    eyebrow: 'Identité',
    title: 'Un T de corridor,',
    accent: 'deux marchés.',
    lead: 'Le monogramme Tivela est un T géométrique formé de deux plans architecturaux, avec deux points cobalt. Il ne reprend aucun pictogramme de maison existant.',
    replay: 'Rejouer le tracé'
  },
  en: {
    eyebrow: 'Identity',
    title: 'A corridor T,',
    accent: 'two markets.',
    lead: 'The Tivela monogram is a geometric T built from two architectural planes, with two cobalt nodes. It does not reuse an existing house icon.',
    replay: 'Replay the draw-in'
  },
  ar: {
    eyebrow: 'الهوية',
    title: 'حرف ممر،',
    accent: 'سوقان.',
    lead: 'مونوغرام تيڤيلا حرف T هندسي من مستويين معماريين مع نقطتين زرقاوين. لا يعيد استخدام أيقونة منزل قائمة.',
    replay: 'إعادة الرسم'
  }
} as const;

export function BrandIdentity({ locale }: { locale: Locale }) {
  const t = COPY[locale];
  const [replayKey, setReplayKey] = useState(0);

  return (
    <div className="px-4 py-10 md:px-8">
      <section className="mx-auto grid max-w-[1180px] gap-10 rounded-[32px] bg-[linear-gradient(160deg,#dbeafe_0%,#eef1f5_48%,#f3e8ff_100%)] px-6 py-12 md:grid-cols-2 md:px-10">
        <div>
          <p className="eyebrow">{t.eyebrow}</p>
          <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight md:text-6xl">
            {t.title} <em className="font-editorial">{t.accent}</em>
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-6 text-muted">{t.lead}</p>
          <button type="button" onClick={() => setReplayKey((n) => n + 1)} className="btn-primary mt-6">
            {t.replay}
          </button>
        </div>
        <div className="flex items-center justify-center">
          <TivelaLogo variant="stacked" size="xl" animated caption replayKey={replayKey} />
        </div>
      </section>
      <section className="mx-auto mt-8 grid max-w-[1180px] gap-4 md:grid-cols-3">
        {(['mark', 'lockup', 'stacked'] as const).map((variant) => (
          <div key={variant} className="flex min-h-[200px] items-center justify-center rounded-[28px] bg-white p-8 shadow-card">
            <TivelaLogo variant={variant} size="lg" caption={variant !== 'mark'} replayKey={replayKey} animated />
          </div>
        ))}
      </section>
      <section className="mx-auto mt-4 grid max-w-[1180px] gap-4 md:grid-cols-2">
        <div className="flex min-h-[200px] items-center justify-center rounded-[28px] bg-white p-8 shadow-card">
          <TivelaLogo variant="stacked" theme="light" size="lg" caption />
        </div>
        <div className="flex min-h-[200px] items-center justify-center rounded-[28px] bg-ink p-8">
          <TivelaLogo variant="stacked" theme="dark" size="lg" caption />
        </div>
      </section>
    </div>
  );
}
