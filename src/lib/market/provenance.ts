const GENERIC_SOURCE = 'BAM-ANCFCC IPAI / DLD — agrégats anonymisés';

export interface ZoneProvenanceInput {
  source?: string | null;
  updated_at?: string | null;
  observation_start?: string | null;
  observation_end?: string | null;
  source_kind?: string | null;
  band_method?: string | null;
  median_price_per_sqm: number;
  p25_price_per_sqm?: number | null;
  p75_price_per_sqm?: number | null;
  country: string;
  sample_count?: number | null;
}

export function isGenericZoneSource(source: string | null | undefined): boolean {
  if (!source) return true;
  return source.trim() === GENERIC_SOURCE || /IPAI/.test(source);
}

export function bandLooksEstimated(median: number, p25: number | null | undefined, p75: number | null | undefined): boolean {
  if (!(median > 0) || p25 == null || p75 == null) return true;
  const low = Math.abs(p25 - Math.round(median * 0.85)) <= 2 || Math.abs(p25 - Math.round(median * 0.84)) <= 2;
  const high = Math.abs(p75 - Math.round(median * 1.15)) <= 2 || Math.abs(p75 - Math.round(median * 1.16)) <= 2;
  return low && high;
}

export function zoneSourceLabel(zone: ZoneProvenanceInput, locale: 'fr' | 'en' | 'ar'): string {
  if (zone.source && !isGenericZoneSource(zone.source)) return zone.source;
  if (zone.country === 'AE') {
    return locale === 'en'
      ? 'Indicative Tivela aggregate from published Dubai community medians. Not a DLD transaction extract for this row.'
      : locale === 'ar'
        ? 'تجميع تيڤيلا استرشادي من وسطاء مجتمعات دبي المنشورة. ليس مستخرجاً صفّياً من دائرة الأراضي.'
        : 'Agrégat Tivela indicatif à partir des médianes de communautés publiées à Dubaï. Ce n’est pas un extrait DLD ligne à ligne.';
  }
  return locale === 'en'
    ? 'Indicative Tivela neighbourhood aggregate. BAM–ANCFCC IPAI measures price movement, not this dirham level.'
    : locale === 'ar'
      ? 'تجميع تيڤيلا استرشادي للحي. مؤشر IPAI يقيس حركة الأسعار وليس هذا المستوى بالدرهم.'
      : 'Agrégat Tivela indicatif de quartier. L’IPAI BAM–ANCFCC mesure le mouvement des prix, pas ce niveau en dirhams.';
}

export function observationWindowLabel(zone: ZoneProvenanceInput, locale: 'fr' | 'en' | 'ar'): string {
  if (zone.observation_start && zone.observation_end) {
    return locale === 'en'
      ? `Observation window ${zone.observation_start} → ${zone.observation_end}`
      : locale === 'ar'
        ? `نافذة الرصد ${zone.observation_start} → ${zone.observation_end}`
        : `Fenêtre d’observation ${zone.observation_start} → ${zone.observation_end}`;
  }
  if (zone.updated_at) {
    const day = zone.updated_at.slice(0, 10);
    return locale === 'en' ? `Last published update ${day}` : locale === 'ar' ? `آخر تحديث منشور ${day}` : `Dernière mise à jour publiée ${day}`;
  }
  return locale === 'en'
    ? 'Observation window not published on this row.'
    : locale === 'ar'
      ? 'نافذة الرصد غير منشورة على هذا الصف.'
      : 'Fenêtre d’observation non publiée sur cette ligne.';
}

export function bandMethodLabel(zone: ZoneProvenanceInput, locale: 'fr' | 'en' | 'ar'): string | null {
  const estimated = zone.band_method === 'estimated_from_median' || bandLooksEstimated(zone.median_price_per_sqm, zone.p25_price_per_sqm, zone.p75_price_per_sqm);
  if (!estimated) return null;
  return locale === 'en'
    ? 'P25–P75 band estimated from the median, not an observed quartile sample.'
    : locale === 'ar'
      ? 'نطاق P25–P75 مقدَّر من الوسيط، وليس عيّنة ربيعية مرصودة.'
      : 'Bande P25–P75 estimée à partir de la médiane, pas un quartile observé.';
}
