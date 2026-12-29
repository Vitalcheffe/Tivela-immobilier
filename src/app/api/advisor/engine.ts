import type { AdvisorCard, AdvisorIntent, AdvisorLink, AdvisorLocale, AdvisorMessage, AdvisorVisitorContext } from '@/components/advisor/types';
import {
  ACQUISITION_AE,
  ACQUISITION_MA,
  DUBAI_RENTAL_TAX,
  citySnapshot,
  detectBudget,
  detectCity,
  detectPropertyType,
  detectSurface,
  detectZone,
  detectZoneFromRoute,
  estimateZone,
  formatInt,
  formatPct,
  localePath,
  netYieldPct,
  zoneBySlug,
  type AdvisorZone
} from './catalog';
import { copyFor } from './copy';

export interface GroundedAdvice {
  reply: string;
  cards: AdvisorCard[];
  links: AdvisorLink[];
  offerLeadCapture: boolean;
  facts: Record<string, unknown>;
  intent: AdvisorIntent | 'estimate' | 'yield' | 'offmarket' | 'explore';
  zone: AdvisorZone | null;
  city: string | null;
  surfaceSqm: number | null;
  budget: number | null;
}

function linksFor(locale: AdvisorLocale, zone: AdvisorZone | null): AdvisorLink[] {
  const t = copyFor(locale).links;
  const links: AdvisorLink[] = [];
  if (zone) links.push({ href: localePath(locale, `/marche/${zone.city}/${zone.slug}`), label: t.zone });
  links.push(
    { href: localePath(locale, '/carte'), label: t.carte },
    { href: localePath(locale, '/vendre-express'), label: t.sell },
    { href: localePath(locale, '/agences'), label: t.agencies },
    { href: localePath(locale, '/tarifs'), label: t.tarifs }
  );
  return links;
}

function zoneCard(zone: AdvisorZone, locale: AdvisorLocale): AdvisorCard {
  const t = copyFor(locale);
  return {
    kind: 'zone',
    eyebrow: zone.cityLabel[locale],
    title: zone.name[locale],
    metrics: [
      { label: t.cards.median, value: `${formatInt(zone.medianPricePerSqm, locale)} ${zone.currency}` },
      { label: t.cards.range, value: `${formatInt(zone.p25PricePerSqm, locale)} – ${formatInt(zone.p75PricePerSqm, locale)}` },
      { label: t.cards.gross, value: formatPct(zone.grossYieldPct, locale) },
      { label: t.cards.net, value: formatPct(netYieldPct(zone), locale) },
      { label: t.cards.yoy, value: `${zone.yoyDeltaPct > 0 ? '+' : ''}${formatPct(zone.yoyDeltaPct, locale)}` },
      { label: t.cards.sample, value: `n = ${zone.sampleCount}` }
    ],
    footnote: t.disclaimer
  };
}

function detectIntent(text: string, context?: AdvisorVisitorContext): GroundedAdvice['intent'] {
  if (context?.intent === 'agency' || /\b(agence|agency|inscrire|register|وكال)/i.test(text)) return 'agency';
  if (context?.intent === 'sell' || /\b(vendre|sell|cession|mandat|بيع)/i.test(text)) return 'sell';
  if (/\b(off[- ]?market|hors marché|penthouse|villa|trouver|find|خارج السوق)/i.test(text)) return 'offmarket';
  if (context?.intent === 'invest' || /\b(rendement|yield|comparer|compare|casa vs|vs duba|عائد|قارن)/i.test(text)) return 'yield';
  if (/\b(estim|valuat|combien vaut|worth|قيمة|قدّر|estimer)/i.test(text)) return 'estimate';
  if (context?.intent === 'buy' || /\b(acheter|buy|acquérir|شراء)/i.test(text)) return 'explore';
  return 'explore';
}

function conversationBlob(messages: AdvisorMessage[]): string {
  return messages
    .filter((m) => m.role === 'user')
    .map((m) => m.content)
    .join('\n');
}

export function runDeterministicAdvisor(
  messages: AdvisorMessage[],
  locale: AdvisorLocale,
  context?: AdvisorVisitorContext
): GroundedAdvice {
  const t = copyFor(locale);
  const lastUser = [...messages].reverse().find((m) => m.role === 'user')?.content ?? '';
  const blob = `${conversationBlob(messages)}\n${context?.route ?? ''}`;
  const intent = detectIntent(`${lastUser} ${blob}`, context);
  const routeZone = detectZoneFromRoute(context?.route);
  const city = detectCity(blob) ?? routeZone?.city ?? null;
  const zone = detectZone(blob, city) ?? routeZone;
  const surfaceSqm = detectSurface(blob);
  const budgetHit = detectBudget(blob);
  const budget = context?.budget ?? (budgetHit?.amount ? budgetHit.amount : null);
  const cards: AdvisorCard[] = [];
  const facts: Record<string, unknown> = { locale, intent, city, budget, surfaceSqm };
  const links = linksFor(locale, zone);
  const userTurns = messages.filter((m) => m.role === 'user').length;

  if (userTurns === 0 || /^(bonjour|hello|hi|salut|مرحبا|السلام)/i.test(lastUser.trim())) {
    return {
      reply: `${t.greeting} ${t.askZone}`,
      cards,
      links,
      offerLeadCapture: false,
      facts,
      intent,
      zone,
      city,
      surfaceSqm,
      budget
    };
  }

  if (intent === 'agency') {
    return {
      reply: `${t.agency} ${t.disclaimer}`,
      cards,
      links: linksFor(locale, null),
      offerLeadCapture: true,
      facts: { ...facts, path: '/agences' },
      intent,
      zone,
      city,
      surfaceSqm,
      budget
    };
  }

  if (intent === 'sell' && !zone) {
    return {
      reply: `${t.sell} ${t.askZone}`,
      cards,
      links: linksFor(locale, null),
      offerLeadCapture: true,
      facts,
      intent,
      zone,
      city,
      surfaceSqm,
      budget
    };
  }

  if (intent === 'offmarket' && !zone) {
    const picks = ['bouskoura-golf', 'anfa-prestige', 'palm-jumeirah', 'emirates-hills']
      .map((slug) => zoneBySlug(slug))
      .filter((z): z is AdvisorZone => Boolean(z));
    for (const pick of picks) cards.push(zoneCard(pick, locale));
    return {
      reply: `${t.offmarket} ${t.disclaimer}`,
      cards,
      links: linksFor(locale, picks[0] ?? null),
      offerLeadCapture: true,
      facts: { ...facts, picks: picks.map((z) => z.slug) },
      intent,
      zone,
      city,
      surfaceSqm,
      budget
    };
  }

  if (intent === 'yield' || (/casa|casablanca|الدار البيضاء/i.test(blob) && /dubai|dubaï|دبي/i.test(blob))) {
    const casa = zone?.country === 'MA' ? zone : zoneBySlug(city === 'casablanca' && zone ? zone.slug : 'anfa-prestige')!;
    const dubai = zone?.country === 'AE' ? zone : zoneBySlug('dubai-hills')!;
    const casaNet = netYieldPct(casa);
    const dubaiNet = netYieldPct(dubai);
    cards.push(
      {
        kind: 'yield',
        eyebrow: casa.cityLabel[locale],
        title: casa.name[locale],
        metrics: [
          { label: t.cards.median, value: `${formatInt(casa.medianPricePerSqm, locale)} ${casa.currency}` },
          { label: t.cards.gross, value: formatPct(casa.grossYieldPct, locale) },
          { label: t.cards.net, value: formatPct(casaNet, locale) },
          { label: t.cards.fees, value: formatPct(ACQUISITION_MA, locale) }
        ]
      },
      {
        kind: 'yield',
        eyebrow: dubai.cityLabel[locale],
        title: dubai.name[locale],
        metrics: [
          { label: t.cards.median, value: `${formatInt(dubai.medianPricePerSqm, locale)} ${dubai.currency}` },
          { label: t.cards.gross, value: formatPct(dubai.grossYieldPct, locale) },
          { label: t.cards.net, value: formatPct(dubaiNet, locale) },
          { label: t.cards.fees, value: formatPct(ACQUISITION_AE, locale) },
          { label: t.cards.tax, value: formatPct(DUBAI_RENTAL_TAX, locale) }
        ],
        footnote: t.disclaimer
      }
    );
    const reply =
      locale === 'ar'
        ? `${t.yieldLead} ${casa.name.ar}: عائد صافٍ ${formatPct(casaNet, locale)} بعد رسوم ${formatPct(ACQUISITION_MA, locale)}. ${dubai.name.ar}: عائد صافٍ ${formatPct(dubaiNet, locale)} بعد رسوم دائرة الأراضي ${formatPct(ACQUISITION_AE, locale)} وضريبة إيجار ${formatPct(DUBAI_RENTAL_TAX, locale)}. ${t.disclaimer}`
        : locale === 'en'
          ? `${t.yieldLead} ${casa.name.en}: net yield ${formatPct(casaNet, locale)} after ${formatPct(ACQUISITION_MA, locale)} Morocco acquisition costs. ${dubai.name.en}: net yield ${formatPct(dubaiNet, locale)} after ${formatPct(ACQUISITION_AE, locale)} DLD fees and ${formatPct(DUBAI_RENTAL_TAX, locale)} rental tax. ${t.disclaimer}`
          : `${t.yieldLead} ${casa.name.fr} : rendement net ${formatPct(casaNet, locale)} après ${formatPct(ACQUISITION_MA, locale)} de frais d’acquisition Maroc. ${dubai.name.en} : rendement net ${formatPct(dubaiNet, locale)} après ${formatPct(ACQUISITION_AE, locale)} de frais DLD et ${formatPct(DUBAI_RENTAL_TAX, locale)} d’impôt locatif. ${t.disclaimer}`;
    return {
      reply,
      cards,
      links: linksFor(locale, casa),
      offerLeadCapture: true,
      facts: {
        ...facts,
        casa: { slug: casa.slug, median: casa.medianPricePerSqm, net: casaNet, acquisition: ACQUISITION_MA },
        dubai: { slug: dubai.slug, median: dubai.medianPricePerSqm, net: dubaiNet, acquisition: ACQUISITION_AE, rentalTax: DUBAI_RENTAL_TAX }
      },
      intent: 'yield',
      zone: casa,
      city: casa.city,
      surfaceSqm,
      budget
    };
  }

  if (zone && surfaceSqm) {
    const propertyType = detectPropertyType(blob, zone);
    const estimate = estimateZone(zone, surfaceSqm, propertyType, locale);
    cards.push(zoneCard(zone, locale), {
      kind: 'estimate',
      eyebrow: zone.name[locale],
      title: t.estimateLead(zone.name[locale], surfaceSqm),
      metrics: [
        { label: t.cards.type, value: propertyType },
        { label: t.cards.surface, value: `${surfaceSqm} m²` },
        { label: t.cards.low, value: `${formatInt(estimate.low, locale)} ${estimate.currency}` },
        { label: t.cards.mid, value: `${formatInt(estimate.mid, locale)} ${estimate.currency}` },
        { label: t.cards.high, value: `${formatInt(estimate.high, locale)} ${estimate.currency}` },
        { label: t.cards.net, value: formatPct(estimate.netYieldPct, locale) }
      ],
      footnote: t.disclaimer
    });
    const reply =
      locale === 'ar'
        ? `${t.estimateLead(zone.name.ar, surfaceSqm)} النمط ${propertyType}. النطاق ${formatInt(estimate.low, locale)} – ${formatInt(estimate.high, locale)} ${estimate.currency}، الوسيط ${formatInt(estimate.mid, locale)} ${estimate.currency}. سعر الحي ${formatInt(zone.medianPricePerSqm, locale)} ${zone.currency}/م² (ر25–ر75: ${formatInt(zone.p25PricePerSqm, locale)}–${formatInt(zone.p75PricePerSqm, locale)}). ${t.disclaimer}`
        : locale === 'en'
          ? `${t.estimateLead(zone.name.en, surfaceSqm)} Typology ${propertyType}. Range ${formatInt(estimate.low, locale)} – ${formatInt(estimate.high, locale)} ${estimate.currency}, mid ${formatInt(estimate.mid, locale)} ${estimate.currency}. District median ${formatInt(zone.medianPricePerSqm, locale)} ${zone.currency}/sqm (P25–P75: ${formatInt(zone.p25PricePerSqm, locale)}–${formatInt(zone.p75PricePerSqm, locale)}). ${t.disclaimer}`
          : `${t.estimateLead(zone.name.fr, surfaceSqm)} Typologie ${propertyType}. Fourchette ${formatInt(estimate.low, locale)} – ${formatInt(estimate.high, locale)} ${estimate.currency}, médiane ${formatInt(estimate.mid, locale)} ${estimate.currency}. Médiane de quartier ${formatInt(zone.medianPricePerSqm, locale)} ${zone.currency}/m² (P25–P75 : ${formatInt(zone.p25PricePerSqm, locale)}–${formatInt(zone.p75PricePerSqm, locale)}). ${t.disclaimer}`;
    return {
      reply,
      cards,
      links,
      offerLeadCapture: true,
      facts: { ...facts, zone: zone.slug, estimate: { low: estimate.low, mid: estimate.mid, high: estimate.high, currency: estimate.currency, net: estimate.netYieldPct } },
      intent: 'estimate',
      zone,
      city: zone.city,
      surfaceSqm,
      budget
    };
  }

  if (zone) {
    cards.push(zoneCard(zone, locale));
    const nearby = zone.nearbySlugs
      .map((slug) => zoneBySlug(slug))
      .filter((z): z is AdvisorZone => Boolean(z))
      .slice(0, 2);
    for (const near of nearby) cards.push(zoneCard(near, locale));
    const askSurface =
      locale === 'ar'
        ? 'إن ذكرت المساحة بالمتر المربع أحسب تقديراً فورياً.'
        : locale === 'en'
          ? 'Share a surface in sqm and I will compute an instant valuation.'
          : 'Indiquez une surface en m² et je calcule une estimation instantanée.';
    const reply =
      locale === 'ar'
        ? `${t.zoneLead(zone.name.ar, zone.cityLabel.ar)} الوسيط ${formatInt(zone.medianPricePerSqm, locale)} ${zone.currency}/م²، النطاق ${formatInt(zone.p25PricePerSqm, locale)}–${formatInt(zone.p75PricePerSqm, locale)}. العائد الصافي ${formatPct(netYieldPct(zone), locale)}. ${askSurface} ${t.disclaimer}`
        : locale === 'en'
          ? `${t.zoneLead(zone.name.en, zone.cityLabel.en)} Median ${formatInt(zone.medianPricePerSqm, locale)} ${zone.currency}/sqm, range ${formatInt(zone.p25PricePerSqm, locale)}–${formatInt(zone.p75PricePerSqm, locale)}. Net yield ${formatPct(netYieldPct(zone), locale)}. ${askSurface} ${t.disclaimer}`
          : `${t.zoneLead(zone.name.fr, zone.cityLabel.fr)} Médiane ${formatInt(zone.medianPricePerSqm, locale)} ${zone.currency}/m², fourchette ${formatInt(zone.p25PricePerSqm, locale)}–${formatInt(zone.p75PricePerSqm, locale)}. Rendement net ${formatPct(netYieldPct(zone), locale)}. ${askSurface} ${t.disclaimer}`;
    return {
      reply,
      cards,
      links,
      offerLeadCapture: true,
      facts: {
        ...facts,
        zone: {
          slug: zone.slug,
          city: zone.city,
          median: zone.medianPricePerSqm,
          p25: zone.p25PricePerSqm,
          p75: zone.p75PricePerSqm,
          gross: zone.grossYieldPct,
          net: netYieldPct(zone),
          currency: zone.currency
        }
      },
      intent,
      zone,
      city: zone.city,
      surfaceSqm,
      budget
    };
  }

  if (city) {
    const snap = citySnapshot(city);
    if (snap) {
      cards.push({
        kind: 'city',
        eyebrow: snap.cityLabel[locale],
        title: t.cityLead(snap.cityLabel[locale], snap.zoneCount),
        metrics: [
          { label: t.cards.range, value: `${formatInt(snap.minMedian, locale)} – ${formatInt(snap.maxMedian, locale)} ${snap.currency}` },
          { label: t.cards.gross, value: formatPct(snap.avgGross, locale) },
          { label: t.cards.net, value: formatPct(snap.avgNet, locale) },
          { label: t.cards.fees, value: formatPct(snap.country === 'MA' ? ACQUISITION_MA : ACQUISITION_AE, locale) }
        ],
        footnote: t.disclaimer
      });
      for (const z of [...snap.zones].sort((a, b) => b.sampleCount - a.sampleCount).slice(0, 3)) {
        cards.push(zoneCard(z, locale));
      }
      const reply =
        locale === 'ar'
          ? `${t.cityLead(snap.cityLabel.ar, snap.zoneCount)} المتوسطات من ${formatInt(snap.minMedian, locale)} إلى ${formatInt(snap.maxMedian, locale)} ${snap.currency}/م². الحي الأكثر سيولة: ${snap.flagship.name.ar} عند ${formatInt(snap.flagship.medianPricePerSqm, locale)} ${snap.currency}/م². ${t.askZone}`
          : locale === 'en'
            ? `${t.cityLead(snap.cityLabel.en, snap.zoneCount)} Medians run from ${formatInt(snap.minMedian, locale)} to ${formatInt(snap.maxMedian, locale)} ${snap.currency}/sqm. Deepest sample: ${snap.flagship.name.en} at ${formatInt(snap.flagship.medianPricePerSqm, locale)} ${snap.currency}/sqm. ${t.askZone}`
            : `${t.cityLead(snap.cityLabel.fr, snap.zoneCount)} Les médianes vont de ${formatInt(snap.minMedian, locale)} à ${formatInt(snap.maxMedian, locale)} ${snap.currency}/m². Échantillon le plus profond : ${snap.flagship.name.fr} à ${formatInt(snap.flagship.medianPricePerSqm, locale)} ${snap.currency}/m². ${t.askZone}`;
      return {
        reply,
        cards,
        links: linksFor(locale, snap.flagship),
        offerLeadCapture: false,
        facts: { ...facts, city: snap },
        intent,
        zone: snap.flagship,
        city,
        surfaceSqm,
        budget
      };
    }
  }

  if (surfaceSqm) {
    return {
      reply: `${t.askZone}`,
      cards,
      links,
      offerLeadCapture: false,
      facts,
      intent: 'estimate',
      zone,
      city,
      surfaceSqm,
      budget
    };
  }

  return {
    reply: `${t.unknown} ${t.askZone}`,
    cards,
    links,
    offerLeadCapture: userTurns >= 2,
    facts,
    intent,
    zone,
    city,
    surfaceSqm,
    budget
  };
}

function intentLabel(locale: AdvisorLocale, intent: string): string {
  const labels: Record<AdvisorLocale, Record<string, string>> = {
    fr: { buy: 'achat', sell: 'vente', invest: 'investissement', agency: 'agence', estimate: 'estimation', yield: 'rendement', offmarket: 'off-market', explore: 'recherche' },
    en: { buy: 'buy', sell: 'sell', invest: 'invest', agency: 'agency', estimate: 'valuation', yield: 'yield', offmarket: 'off-market', explore: 'search' },
    ar: { buy: 'شراء', sell: 'بيع', invest: 'استثمار', agency: 'وكالة', estimate: 'تقييم', yield: 'عائد', offmarket: 'خارج السوق', explore: 'بحث' }
  };
  return labels[locale][intent] ?? intent;
}

export function buildCloserBrief(input: {
  locale: AdvisorLocale;
  name: string;
  intent: string;
  zone: AdvisorZone | null;
  budget: number | null;
  surfaceSqm: number | null;
  estimate?: { low: number; high: number; currency: string } | null;
}): string {
  const t = copyFor(input.locale);
  const lines = [
    t.closerIntro,
    `${input.locale === 'ar' ? 'الاسم' : input.locale === 'en' ? 'Name' : 'Nom'} : ${input.name}`,
    `${input.locale === 'ar' ? 'النية' : input.locale === 'en' ? 'Intent' : 'Intention'} : ${intentLabel(input.locale, input.intent)}`,
    input.zone ? `${input.zone.cityLabel[input.locale]} · ${input.zone.name[input.locale]}` : null,
    input.budget ? `Budget : ${input.budget}` : null,
    input.surfaceSqm ? `${input.surfaceSqm} m²` : null,
    input.estimate ? `${input.estimate.low} – ${input.estimate.high} ${input.estimate.currency}` : null
  ];
  return lines.filter(Boolean).join('\n');
}

export function whatsappCloserUrl(brief: string): string {
  const phone = (process.env.NEXT_PUBLIC_WHATSAPP_PHONE || '').replace(/\D/g, '');
  const text = encodeURIComponent(brief);
  return phone ? `https://wa.me/${phone}?text=${text}` : `https://wa.me/?text=${text}`;
}
