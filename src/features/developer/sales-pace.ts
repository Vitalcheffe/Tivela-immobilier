/* ------------------------------------------------------------------ */
/* Entonnoir ventes + projection « soldé dans X mois » (spec §5.1).    */
/* Calcul pur sur des compteurs réels : vues 90 j, leads, visites,     */
/* réservations, signatures. Aucune donnée inventée : sans rythme      */
/* observé, la projection est honnêtement absente.                    */
/* ------------------------------------------------------------------ */

export const FUNNEL_WINDOW_DAYS = 90;
export const WEEKS_PER_MONTH = 4.345;

export type FunnelStageKey = 'views' | 'leads' | 'visits' | 'reservations' | 'signatures';

export interface SalesFunnelInput {
  /** Vues du programme (analytics_events, 90 jours). */
  views90d: number;
  /** Leads dont la propriété d'intérêt est ce programme. */
  leads: number;
  /** Visites réservées (non annulées) sur ce programme. */
  visits: number;
  /** Réservations aux statuts actifs (requested, option_48h, confirmed). */
  reservations: number;
  /** Lots signés (statut vendu). */
  signatures: number;
  /** Lots totaux du programme. */
  unitsTotal: number;
  /** Réservations créées dans la fenêtre d'observation (rythme). */
  reservations90d: number;
  /** Fenêtre d'observation en semaines (défaut : 90 j). */
  weeksObserved?: number;
}

export interface FunnelStage {
  key: FunnelStageKey;
  count: number;
  /** Part des vues (100 % au sommet), null si vues = 0. */
  pctOfViews: number | null;
  /** Conversion depuis l'étape précédente, null si précédente vide. */
  conversionFromPrev: number | null;
}

export interface SalesPace {
  stages: FunnelStage[];
  /** Réservations par semaine sur la fenêtre observée. */
  pacePerWeek: number;
  unitsTotal: number;
  unitsRemaining: number;
  /** null tant qu'aucun rythme n'est observable (honnête). */
  weeksToSellout: number | null;
  monthsToSellout: number | null;
}

export function buildSalesPace(input: SalesFunnelInput): SalesPace {
  const weeks = input.weeksObserved ?? FUNNEL_WINDOW_DAYS / 7;
  const counts: Record<FunnelStageKey, number> = {
    views: Math.max(0, Math.round(input.views90d)),
    leads: Math.max(0, Math.round(input.leads)),
    visits: Math.max(0, Math.round(input.visits)),
    reservations: Math.max(0, Math.round(input.reservations)),
    signatures: Math.max(0, Math.round(input.signatures))
  };
  const order: FunnelStageKey[] = ['views', 'leads', 'visits', 'reservations', 'signatures'];
  const stages: FunnelStage[] = order.map((key, index) => {
    const prev = index > 0 ? counts[order[index - 1]] : 0;
    return {
      key,
      count: counts[key],
      pctOfViews: counts.views > 0 ? Math.round((counts[key] / counts.views) * 100) : null,
      conversionFromPrev: index > 0 && prev > 0 ? Math.round((counts[key] / prev) * 100) : null
    };
  });

  // Le rythme affiché est arrondi au dixième ; la projection part de ce
  // même rythme arrondi pour que les chiffres montrés soient cohérents
  // entre eux (« 0,5/semaine → 70 semaines » et non 75).
  const pacePerWeek = weeks > 0 ? Math.round((Math.max(0, input.reservations90d) / weeks) * 10) / 10 : 0;
  const unitsRemaining = Math.max(0, input.unitsTotal - counts.signatures);
  const weeksToSellout = pacePerWeek > 0 && unitsRemaining > 0 ? unitsRemaining / pacePerWeek : null;

  return {
    stages,
    pacePerWeek,
    unitsTotal: Math.max(0, Math.round(input.unitsTotal)),
    unitsRemaining,
    weeksToSellout,
    monthsToSellout: weeksToSellout != null ? Math.round((weeksToSellout / WEEKS_PER_MONTH) * 10) / 10 : null
  };
}

/** Libellé du stade, FR/EN/AR. */
export function funnelStageLabel(key: FunnelStageKey, locale: 'fr' | 'en' | 'ar'): string {
  const labels: Record<FunnelStageKey, Record<'fr' | 'en' | 'ar', string>> = {
    views: { fr: 'Vues (90 j)', en: 'Views (90 d)', ar: 'مشاهدات (90 يومًا)' },
    leads: { fr: 'Leads', en: 'Leads', ar: 'عملاء محتملون' },
    visits: { fr: 'Visites', en: 'Visits', ar: 'زيارات' },
    reservations: { fr: 'Réservations', en: 'Reservations', ar: 'حجوزات' },
    signatures: { fr: 'Signatures', en: 'Signatures', ar: 'توقيعات' }
  };
  return labels[key][locale];
}
