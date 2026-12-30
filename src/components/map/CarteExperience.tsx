'use client';

import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { EDITORIAL_EASE } from '@/components/motion/ease';
import { COPY } from './copy';
import { DualHubExplorer } from './DualHubExplorer';
import { HubSwitcher } from './HubSwitcher';
import { InvestmentComparator } from './InvestmentComparator';
import {
  DEFAULT_BUDGET,
  DEFAULT_ZONE_A,
  DEFAULT_ZONE_B,
  ZONE_BY_ID,
  hydrateMapZones,
  type MapZone,
  clampBudget,
  parseHub,
  parseZoneId,
  type CarteLocale,
  type HubId,
  type PriceUnit
} from './zones';

interface CarteExperienceProps {
  locale: CarteLocale;
  initialA?: string;
  initialB?: string;
  initialBudget?: string;
  initialHub?: string;
  zones?: MapZone[];
}

export function CarteExperience({ locale, zones = [], initialA, initialB, initialBudget, initialHub }: CarteExperienceProps) {
  hydrateMapZones(zones);
  const copy = COPY[locale];
  const [unit, setUnit] = useState<PriceUnit>('MAD');
  const [hub, setHub] = useState<HubId>(() => parseHub(initialHub));
  const [zoneA, setZoneA] = useState(() => parseZoneId(initialA, DEFAULT_ZONE_A));
  const [zoneB, setZoneB] = useState(() => parseZoneId(initialB, DEFAULT_ZONE_B));
  const [budgetMad, setBudgetMad] = useState(() => clampBudget(initialBudget ? Number(initialBudget) : DEFAULT_BUDGET));
  const [selectedId, setSelectedId] = useState<string>(() => parseZoneId(initialA, DEFAULT_ZONE_A));

  const syncUrl = useCallback((nextHub: HubId, a: string, b: string, budget: number) => {
    const url = new URL(window.location.href);
    url.searchParams.set('hub', nextHub);
    url.searchParams.set('a', a);
    url.searchParams.set('b', b);
    url.searchParams.set('budget', String(budget));
    window.history.replaceState(null, '', url.toString());
  }, []);

  useEffect(() => {
    syncUrl(hub, zoneA, zoneB, budgetMad);
  }, [hub, zoneA, zoneB, budgetMad, syncUrl]);

  const onSelect = useCallback(
    (id: string) => {
      setSelectedId(id);
      const zone = ZONE_BY_ID[id];
      if (!zone) return;
      if (hub === 'MA' && zone.market === 'AE') setHub('AE');
      if (hub === 'AE' && zone.market === 'MA') setHub('MA');
    },
    [hub]
  );

  const scrollToComparator = useCallback(() => {
    const go = () => document.getElementById('comparateur')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(go);
    });
    window.setTimeout(go, 160);
    window.setTimeout(go, 520);
  }, []);

  const onCompare = useCallback(
    (slot: 'a' | 'b', zoneId: string) => {
      if (slot === 'a') {
        setZoneA(zoneId);
        if (zoneB === zoneId) setZoneB(zoneId === DEFAULT_ZONE_B ? DEFAULT_ZONE_A : DEFAULT_ZONE_B);
      } else {
        setZoneB(zoneId);
        if (zoneA === zoneId) setZoneA(zoneId === DEFAULT_ZONE_A ? DEFAULT_ZONE_B : DEFAULT_ZONE_A);
      }
      setSelectedId(zoneId);
      setHub('compare');
      scrollToComparator();
    },
    [scrollToComparator, zoneA, zoneB]
  );

  const onHub = useCallback(
    (next: HubId) => {
      setHub(next);
      if (next === 'MA' && ZONE_BY_ID[selectedId]?.market !== 'MA') setSelectedId(DEFAULT_ZONE_A);
      if (next === 'AE' && ZONE_BY_ID[selectedId]?.market !== 'AE') setSelectedId(DEFAULT_ZONE_B);
      if (next === 'compare') scrollToComparator();
    },
    [scrollToComparator, selectedId]
  );

  return (
    <div className="overflow-x-hidden bg-[#FAF9F6] text-[#111111]">
      <header className="px-4 pt-4 md:px-6">
        <div className="mx-auto max-w-[1180px] overflow-hidden rounded-[32px] border border-[#E7E3DC] bg-[#FAF9F6] px-6 py-12 md:px-10 md:py-16">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.eyebrow}</p>
          <h1 className={`mt-4 max-w-4xl font-display text-4xl font-semibold tracking-tight md:text-6xl ${locale === 'ar' ? 'leading-[1.35]' : 'leading-[1.05]'}`}>
            {copy.titleBefore} <em className="font-editorial text-[#111111]">{copy.titleAccent}</em> {copy.titleAfter}
          </h1>
          <p className="mt-5 max-w-2xl text-base text-[#5C5852] md:text-lg">{copy.subtitle}</p>
          <p className="mt-4 text-xs text-[#5C5852]">{copy.disclaimer}</p>
          <div className="mt-8">
            <HubSwitcher hub={hub} copy={copy} onChange={onHub} />
          </div>
          <motion.p
            key={hub}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
            className="mt-5 text-xs uppercase tracking-[0.16em] text-[#5C5852]"
          >
            {copy.corridor}
          </motion.p>
        </div>
      </header>

      <div className="pt-10">
        <DualHubExplorer
          locale={locale}
          hub={hub}
          unit={unit}
          selectedId={selectedId}
          onUnitChange={setUnit}
          onSelect={onSelect}
          onCompare={onCompare}
        />
      </div>

      <InvestmentComparator
        locale={locale}
        unit={unit}
        zoneA={zoneA}
        zoneB={zoneB}
        budgetMad={budgetMad}
        onZoneA={setZoneA}
        onZoneB={setZoneB}
        onBudgetMad={(value) => setBudgetMad(clampBudget(value))}
      />

      <section className="px-4 pb-16 md:px-6">
        <div className="mx-auto max-w-[1180px] rounded-[28px] border border-[#E7E3DC] bg-white p-6 md:p-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.methodTitle}</p>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[#5C5852]">{copy.methodBody}</p>
          <p className="mt-4 text-xs uppercase tracking-[0.14em] text-[#5C5852]">{copy.sources}</p>
        </div>
      </section>
    </div>
  );
}
