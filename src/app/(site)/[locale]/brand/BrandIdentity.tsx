'use client';

import { useState } from 'react';
import { TivelaLogo } from '@/components/brand/TivelaLogo';

type Locale = 'fr' | 'en' | 'ar';

const COPY = {
  fr: {
    eyebrow: 'Identité',
    title: 'Le monogramme',
    accent: 'Tivela.',
    replay: 'Rejouer le tracé'
  },
  en: {
    eyebrow: 'Identity',
    title: 'The Tivela',
    accent: 'monogram.',
    replay: 'Replay the draw-in'
  },
  ar: {
    eyebrow: 'الهوية',
    title: 'مونوغرام',
    accent: 'تيڤيلا.',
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
          <h1 className="font-display text-4xl font-semibold tracking-tight md:text-6xl">
            {t.title} <em className="font-editorial">{t.accent}</em>
          </h1>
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
