'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { ownerCopy } from './copy';
import type { DashLocale } from './locale';
import {
  DEFAULT_ESTIMATE,
  recommendedStrategy,
  runOwnerEstimate,
  type OwnerEstimateInput,
  type OwnerPitch,
  type SaleStrategy
} from './model';
import { PitchComparator } from './PitchComparator';
import { SmartEstimateAnchor } from './SmartEstimateAnchor';

/**
 * Aperçu « Exemple » : deux cartes abstraites, tous les champs de comparaison
 * à « — », pour montrer la structure sans inventer le moindre chiffre ni nom.
 */
function examplePitches(copy: ReturnType<typeof ownerCopy>): OwnerPitch[] {
  const base = {
    listingId: null,
    firm: null,
    city: null,
    commissionPct: null,
    exclusivityDays: null,
    status: null
  };
  return [
    { ...base, id: 'example-agency', kind: 'agency', message: copy.examplePitchMessage },
    { ...base, id: 'example-agent', kind: 'agent', message: copy.examplePitchMessage }
  ];
}

export function OwnerLanding({ locale }: { locale: DashLocale }) {
  const copy = ownerCopy(locale);
  const [estimateInput, setEstimateInput] = useState<OwnerEstimateInput>(DEFAULT_ESTIMATE);
  const [strategy, setStrategy] = useState<SaleStrategy>(() => recommendedStrategy(runOwnerEstimate(DEFAULT_ESTIMATE)));

  return (
    <div className="bg-[#FAF9F6] text-[#111111]">
      <section className="mx-auto grid max-w-[1180px] gap-8 px-4 pb-10 pt-4 md:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#736E66]">{copy.landingEyebrow}</p>
          <h1 className="mt-4 font-display text-4xl tracking-tight text-[#111111] md:text-6xl">
            {copy.landingBefore} <em className="font-editorial">{copy.landingAccent}</em> {copy.landingAfter}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#736E66]">{copy.landingLead}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/vendre-express" className="inline-flex rounded-full bg-[#111111] px-5 py-3 text-sm font-semibold text-white">
              {copy.ctaSell}
            </Link>
            <Link
              href="/workspace/proprietaire"
              className="inline-flex rounded-full border border-[#E7E3DC] bg-white px-5 py-3 text-sm font-semibold text-[#111111]"
            >
              {copy.ctaWorkspace}
            </Link>
          </div>
        </div>
        <div className="relative h-72 overflow-hidden rounded-[32px] border border-[#E7E3DC] md:h-[420px]">
          <Image
            src="/media/editorial/villa-pool-white.jpg"
            alt={copy.heroAlt}
            fill
            className="object-cover"
            sizes="(min-width: 1024px) 520px, 100vw"
            priority
          />
        </div>
      </section>

      <section className="mx-auto max-w-[1180px] px-4 py-8 md:px-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#736E66]">{copy.previewEyebrow}</p>
        <h2 className="mt-2 font-display text-3xl tracking-tight md:text-4xl">{copy.previewTitle}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#736E66]">{copy.previewLead}</p>
        <div className="mt-6 grid gap-6">
          <SmartEstimateAnchor
            locale={locale}
            value={estimateInput}
            onChange={setEstimateInput}
            strategy={strategy}
            onStrategy={setStrategy}
            compact
          />
          <PitchComparator
            locale={locale}
            pitches={examplePitches(copy)}
            decisions={{}}
            compact
            exampleNote={copy.exampleLabel}
          />
        </div>
      </section>

      <section className="mx-auto max-w-[1180px] px-4 py-10 md:px-6">
        <h2 className="font-display text-3xl tracking-tight">{copy.pathTitle}</h2>
        <p className="mt-3 max-w-2xl text-sm text-[#736E66]">{copy.pathLead}</p>
        <ol className="mt-6 grid gap-3 md:grid-cols-4">
          {[copy.steps.estimate, copy.steps.compete, copy.steps.visits, copy.steps.notary].map((step, i) => (
            <li key={step.title} className="rounded-[24px] border border-[#E7E3DC] bg-white p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#736E66]">{i + 1}</p>
              <p className="mt-2 text-base font-semibold">{step.title}</p>
              <p className="mt-1 text-sm text-[#736E66]">{step.hint}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-[1180px] px-4 py-6 md:px-6">
        <h2 className="font-display text-3xl tracking-tight">{copy.guaranteeTitle}</h2>
        <ul className="mt-5 grid gap-3 md:grid-cols-3">
          {[copy.g1, copy.g2, copy.g3].map((item) => (
            <li key={item} className="rounded-[24px] border border-[#E7E3DC] bg-white p-5 text-sm leading-relaxed text-[#111111]">
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-[1180px] px-4 py-10 md:px-6">
        <h2 className="font-display text-3xl tracking-tight">{copy.faqTitle}</h2>
        <div className="mt-5 space-y-3">
          {copy.faqs.map((faq) => (
            <details key={faq.q} className="rounded-[24px] border border-[#E7E3DC] bg-white px-5 py-4">
              <summary className="cursor-pointer text-sm font-semibold">{faq.q}</summary>
              <p className="mt-2 text-sm leading-relaxed text-[#736E66]">{faq.a}</p>
            </details>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/vendre-express" className="inline-flex rounded-full bg-[#111111] px-5 py-3 text-sm font-semibold text-white">
            {copy.ctaSell}
          </Link>
          <Link
            href="/workspace/proprietaire"
            className="inline-flex rounded-full border border-[#E7E3DC] bg-white px-5 py-3 text-sm font-semibold"
          >
            {copy.ctaWorkspace}
          </Link>
        </div>
      </section>
    </div>
  );
}
