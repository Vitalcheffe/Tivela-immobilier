'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { GUIDE_CATEGORIES, GUIDES, type GuideCategory, type GuideLocale } from '@/data/guides';
import { PILLAR_GUIDES } from '@/data/pillar-guides';
import { GuideCard } from './GuideCard';
import { guidesHubCopy } from './copy';

export function GuidesHub({ locale }: { locale: GuideLocale }) {
  const copy = guidesHubCopy(locale);
  const [category, setCategory] = useState<GuideCategory | 'all'>('all');
  const guides = useMemo(
    () => {
      const all = [...PILLAR_GUIDES, ...GUIDES];
      return category === 'all' ? all : all.filter((guide) => guide.categories.includes(category));
    },
    [category]
  );

  return (
    <div className="bg-[#FAF9F6] text-[#111111]">
      <header className="border-b border-[#E7E3DC]">
        <div className="mx-auto grid max-w-[1180px] gap-8 px-4 py-12 md:grid-cols-[1.15fr_0.85fr] md:px-8 md:py-16">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">{copy.eyebrow}</p>
            <h1 className="mt-4 max-w-3xl font-display text-4xl font-semibold tracking-tight md:text-6xl">
              {copy.titleBefore}{' '}
              <em className="font-editorial text-[#111111]">{copy.titleAccent}</em> {copy.titleAfter}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#5C5852]">{copy.intro}</p>
          </div>
          <div className="relative min-h-[220px] overflow-hidden border border-[#E7E3DC] bg-[#E7E3DC] md:min-h-[280px]">
            <Image
              src="/media/editorial/hero-daylight.jpg"
              alt={locale === 'ar' ? 'عمارة في ضوء النهار' : locale === 'en' ? 'Daylight architecture' : 'Architecture en lumière du jour'}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 40vw"
              className="object-cover"
            />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1180px] px-4 py-8 md:px-8">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label={copy.all}>
          <FilterPill active={category === 'all'} onClick={() => setCategory('all')} label={copy.all} />
          {GUIDE_CATEGORIES.map((item) => (
            <FilterPill
              key={item}
              active={category === item}
              onClick={() => setCategory(item)}
              label={copy.categories[item]}
            />
          ))}
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {guides.map((guide, index) => (
            <GuideCard key={guide.slug} guide={guide} locale={locale} featured={category === 'all' && index === 0} />
          ))}
        </div>

        <section className="mt-12 border-t border-[#E7E3DC] pt-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">{copy.next}</p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {copy.conversions.map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className="border border-[#E7E3DC] bg-white p-5 transition-colors hover:border-[#111111] md:p-6"
              >
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#5C5852]">{card.kicker}</p>
                <h2 className="mt-2 font-display text-xl font-semibold tracking-tight md:text-2xl">{card.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#5C5852]">{card.body}</p>
                <span className="mt-4 inline-block text-sm font-semibold underline-offset-4 hover:underline">{card.cta}</span>
              </Link>
            ))}
          </div>
        </section>

        <p className="mt-10 max-w-3xl text-sm leading-relaxed text-[#6B6B6B]">{copy.disclaimer}</p>
      </div>
    </div>
  );
}

function FilterPill({
  active,
  onClick,
  label
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`rounded-full border px-4 py-2 text-sm transition-colors ${
        active
          ? 'border-[#111111] bg-[#111111] text-[#FAF9F6]'
          : 'border-[#E7E3DC] bg-white text-[#111111] hover:border-[#111111]'
      }`}
    >
      {label}
    </button>
  );
}
