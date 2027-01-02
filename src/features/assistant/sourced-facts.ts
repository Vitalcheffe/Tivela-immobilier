import { DIASPORA_SOURCES, DIASPORA_STEPS } from '@/lib/diaspora/protocol';
import { GUIDES, getGuide } from '@/data/guides';
import { getIpaiAnchor, IPAI_PERIOD, IPAI_SOURCE } from '@/data/ipai-anchors';
import { GOLDEN_VISA_AED } from '@/components/simulator/calc';
import type { AssistantLocale } from './language';

export const GOLDEN_VISA_FACT = {
  thresholdAed: GOLDEN_VISA_AED,
  source: 'ICP UAE Golden Visa, property threshold AED 2,000,000',
  dated: 'ICP public rule, checked 2026-12',
  href: 'https://icp.gov.ae/en/',
  note: {
    fr: 'Le seuil public souvent cité est 2 000 000 AED, un ou plusieurs biens enregistrés au nom du demandeur. L’ICP décide l’éligibilité. Tivela ne délivre aucun visa.',
    en: 'The commonly cited public threshold is AED 2,000,000, one or more properties registered in the applicant’s name. ICP decides eligibility. Tivela issues no visa.',
    ar: 'العتبة العامة المذكورة غالباً هي 2 000 000 درهم إماراتي، لعقار أو أكثر مسجّل باسم مقدّم الطلب. الهيئة الاتحادية للهوية والجنسية تقرر الأهلية. تيڤيلا لا تصدر أي تأشيرة.'
  }
} as const;

export function goldenVisaRules(locale: AssistantLocale) {
  return {
    thresholdAed: GOLDEN_VISA_FACT.thresholdAed,
    source: GOLDEN_VISA_FACT.source,
    dated: GOLDEN_VISA_FACT.dated,
    href: GOLDEN_VISA_FACT.href,
    note: GOLDEN_VISA_FACT.note[locale],
    legalDisclaimer:
      locale === 'en'
        ? 'This is a published threshold, not a visa decision. Confirm with ICP or a licensed adviser.'
        : locale === 'ar'
          ? 'هذه عتبة منشورة وليست قرار تأشيرة. أكّدوا لدى الهيئة أو مستشار مرخّص.'
          : 'Ceci est un seuil publié, pas une décision de visa. Confirmez auprès de l’ICP ou d’un conseil habilité.'
  };
}

export function ipaiForCity(city: string | undefined, locale: AssistantLocale) {
  const anchor = getIpaiAnchor(city || 'national');
  return {
    city: anchor.city,
    period: IPAI_PERIOD,
    source: IPAI_SOURCE,
    bulletin: anchor.bulletin,
    indexGlobal: anchor.indexGlobal,
    qoqPct: anchor.qoqPct,
    yoyPct: anchor.yoyPct,
    note:
      locale === 'en'
        ? 'IPAI measures price movement, not the dirham or dirham-equivalent level per square metre.'
        : locale === 'ar'
          ? 'مؤشر IPAI يقيس حركة الأسعار وليس مستوى الدرهم للمتر المربع.'
          : 'L’IPAI mesure le mouvement des prix, pas le niveau en dirhams au m².'
  };
}

export function diasporaJourney(locale: AssistantLocale) {
  return {
    steps: DIASPORA_STEPS.map((step) => ({
      id: step.id,
      index: step.index,
      title: step.title[locale],
      facts: step.facts.map((fact) => {
        const source = DIASPORA_SOURCES[fact.sourceId];
        return {
          text: fact.text[locale],
          source: source?.label[locale] ?? fact.sourceId,
          dated: source?.dated ?? null,
          href: source?.href ?? null
        };
      }),
      checks: step.checks.map((check) => check.label[locale])
    })),
    disclaimer:
      locale === 'en'
        ? 'Public framework only. A notary, lawyer or licensed adviser confirms the file.'
        : locale === 'ar'
          ? 'إطار عام فقط. الموثق أو المحامي أو المستشار المرخّص يؤكد الملف.'
          : 'Cadre public uniquement. Un notaire, un avocat ou un conseil habilité confirme le dossier.'
  };
}

export function publishedGuides(locale: AssistantLocale, slug?: string) {
  if (slug) {
    const guide = getGuide(slug);
    if (!guide) return { empty: true, guides: [] as const };
    return {
      empty: false,
      guides: [
        {
          slug: guide.slug,
          title: guide.title[locale],
          dek: guide.dek[locale],
          updated: guide.updated,
          takeaways: guide.takeaways.map((item) => item[locale]),
          path: `/guides/${guide.slug}`
        }
      ]
    };
  }
  return {
    empty: GUIDES.length === 0,
    guides: GUIDES.slice(0, 8).map((guide) => ({
      slug: guide.slug,
      title: guide.title[locale],
      dek: guide.dek[locale],
      updated: guide.updated,
      path: `/guides/${guide.slug}`
    }))
  };
}
