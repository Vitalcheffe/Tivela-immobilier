import type { AdvisorLocale } from '@/components/advisor/types';

export const ADVISOR_COPY = {
  fr: {
    greeting:
      'Je suis le conseiller Tivela. Je m’appuie sur les médianes anonymisées Casa, Rabat, Marrakech, Tanger et Dubaï — prix au m², fourchette P25–P75, estimation et rendement net.',
    askZone: 'Indiquez une ville ou un quartier (Bouskoura, Anfa, Souissi, Palmeraie, Dubai Hills…) et, si vous le souhaitez, une surface en m².',
    unknown:
      'Je peux chiffrer un quartier, estimer un bien, comparer Casa et Dubaï, ou ouvrir un dossier off-market. Que souhaitez-vous préciser ?',
    zoneLead: (name: string, city: string) => `${name}, ${city} — médiane Tivela anonymisée, hors prix d’annonce.`,
    estimateLead: (name: string, surface: number) => `Estimation indicative pour ${surface} m² à ${name}.`,
    cityLead: (city: string, count: number) => `${city} : ${count} quartiers suivis, fourchette des médianes au m².`,
    yieldLead: 'Comparaison de rendement net après frais d’acquisition. Dubaï : 0 % d’impôt locatif sur le revenu.',
    offmarket:
      'Le desk privé Tivela traite villas et penthouses hors marché, sans publier d’adresses. Laissez un brief et un conseiller ouvre le dossier.',
    agency: 'Les agences vérifiées rejoignent Tivela via l’annuaire et les formules studio. Je peux préparer l’inscription.',
    sell: 'Pour céder un bien, le parcours express pose le mandat, la zone et la fourchette. Je peux aussi estimer d’abord.',
    disclaimer: 'Chiffres indicatifs, non contractuels. Médianes de marché Tivela, pas un avis de valeur réglementé.',
    links: {
      zone: 'Fiche quartier',
      carte: 'Carte Maroc ↔ Émirats arabes unis',
      sell: 'Vendre en express',
      agencies: 'Annuaire des agences',
      tarifs: 'Formules Tivela',
      collection: 'Collection'
    },
    cards: {
      median: 'Médiane / m²',
      range: 'P25 – P75',
      gross: 'Rendement brut',
      net: 'Rendement net',
      yoy: 'Variation 12 mois',
      sample: 'Échantillon',
      low: 'Bas',
      mid: 'Médiane estimée',
      high: 'Haut',
      fees: 'Frais d’acquisition',
      tax: 'Impôt locatif',
      surface: 'Surface',
      type: 'Typologie'
    },
    closerIntro: 'Brief Tivela — conseiller privé'
  },
  en: {
    greeting:
      'I am the Tivela advisor. I work from anonymised medians for Casablanca, Rabat, Marrakech, Tangier and Dubai — price per sqm, P25–P75 range, valuation and net yield.',
    askZone: 'Name a city or district (Bouskoura, Anfa, Souissi, Palmeraie, Dubai Hills…) and, if you wish, a surface in sqm.',
    unknown:
      'I can price a district, value a home, compare Casablanca and Dubai, or open an off-market brief. What should we refine?',
    zoneLead: (name: string, city: string) => `${name}, ${city} — anonymised Tivela median, not an asking price.`,
    estimateLead: (name: string, surface: number) => `Indicative valuation for ${surface} sqm in ${name}.`,
    cityLead: (city: string, count: number) => `${city}: ${count} tracked districts, median price-per-sqm range.`,
    yieldLead: 'Net-yield comparison after acquisition costs. Dubai: 0% tax on rental income.',
    offmarket:
      'The Tivela private desk handles off-market villas and penthouses without publishing addresses. Leave a brief and an advisor will open the file.',
    agency: 'Verified agencies join Tivela through the directory and studio plans. I can prepare the listing request.',
    sell: 'To sell, the express path captures mandate, district and range. I can also value the home first.',
    disclaimer: 'Indicative figures, not contractual. Tivela market medians, not a regulated appraisal.',
    links: {
      zone: 'District page',
      carte: 'Morocco ↔ United Arab Emirates map',
      sell: 'Express sale',
      agencies: 'Agency directory',
      tarifs: 'Tivela plans',
      collection: 'Collection'
    },
    cards: {
      median: 'Median / sqm',
      range: 'P25 – P75',
      gross: 'Gross yield',
      net: 'Net yield',
      yoy: '12-month change',
      sample: 'Sample',
      low: 'Low',
      mid: 'Estimated mid',
      high: 'High',
      fees: 'Acquisition costs',
      tax: 'Rental tax',
      surface: 'Surface',
      type: 'Typology'
    },
    closerIntro: 'Tivela brief — private advisor'
  },
  ar: {
    greeting:
      'أنا مستشار Tivela. أعتمد على متوسطات مجهولة للدار البيضاء والرباط ومراكش وطنجة ودبي — سعر المتر، نطاق الربع الأول والثالث، التقييم والعائد الصافي.',
    askZone: 'حدّد مدينة أو حياً (بوسكورة، أنفا، السويسي، النخيل، دبي هيلز…) والمساحة بالمتر إن رغبت.',
    unknown: 'يمكنني تسعير حي، أو تقييم عقار، أو مقارنة الدار البيضاء ودبي، أو فتح ملف خارج السوق. بماذا نبدأ؟',
    zoneLead: (name: string, city: string) => `${name}، ${city} — وسيط Tivela المجهول، وليس سعر عرض.`,
    estimateLead: (name: string, surface: number) => `تقييم إرشادي لمساحة ${surface} م² في ${name}.`,
    cityLead: (city: string, count: number) => `${city}: ${count} أحياء متابعة، نطاق متوسط سعر المتر.`,
    yieldLead: 'مقارنة العائد الصافي بعد رسوم الاقتناء. دبي: ضريبة دخل إيجاري 0٪.',
    offmarket:
      'مكتب Tivela الخاص يتولى الفلل والبنتهاوس خارج السوق دون نشر العناوين. اترك موجزاً ليفتح المستشار الملف.',
    agency: 'تنضم الوكالات المعتمدة عبر الدليل وباقات الاستوديو. يمكنني تجهيز طلب التسجيل.',
    sell: 'للبيع، المسار السريع يسجّل التفويض والحي والنطاق. ويمكنني التقييم أولاً.',
    disclaimer: 'أرقام إرشادية وغير تعاقدية. متوسطات سوق Tivela وليست تقييماً نظامياً.',
    links: {
      zone: 'صفحة الحي',
      carte: 'خريطة المغرب ↔ الإمارات العربية المتحدة',
      sell: 'بيع سريع',
      agencies: 'دليل الوكالات',
      tarifs: 'باقات Tivela',
      collection: 'المجموعة'
    },
    cards: {
      median: 'الوسيط / م²',
      range: 'ر25 – ر75',
      gross: 'العائد الإجمالي',
      net: 'العائد الصافي',
      yoy: 'تغير 12 شهراً',
      sample: 'العينة',
      low: 'الأدنى',
      mid: 'الوسيط المقدّر',
      high: 'الأعلى',
      fees: 'رسوم الاقتناء',
      tax: 'ضريبة الإيجار',
      surface: 'المساحة',
      type: 'النمط'
    },
    closerIntro: 'موجز Tivela — مستشار خاص'
  }
} as const;

export function copyFor(locale: AdvisorLocale) {
  return ADVISOR_COPY[locale];
}
