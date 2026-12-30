import type { GuideCategory, GuideLocale } from '@/data/guides';

export const GUIDES_HUB_COPY = {
  fr: {
    metaTitle: 'Guides immobiliers Maroc & Émirats — Tivela',
    metaDescription:
      'Dossiers institutionnels Tivela : frais de notaire Maroc, titre foncier ANCFCC, charges DLD Dubaï, permis Trakheesi et Madhmoun, Golden Visa 2 M AED, arbitrage Maroc ↔ Émirats.',
    eyebrow: 'Dossiers · Maroc ↔ Émirats Arabes Unis',
    titleBefore: 'Les questions qui',
    titleAccent: 'sécurisent',
    titleAfter: 'un achat.',
    intro:
      'Six dossiers éditoriaux pour acheteurs et investisseurs : fiscalité, titre, charges, permis d’annonce, Golden Visa et arbitrage de corridor. Chiffres indicatifs, jamais contractuels.',
    all: 'Tous les dossiers',
    reading: 'min de lecture',
    open: 'Lire le dossier',
    disclaimer:
      'Les prix, rendements et barèmes cités sont indicatifs. Ils ne remplacent ni le notaire, ni l’ANCFCC, ni le DLD, ni un conseil fiscal.',
    next: 'Poursuivre avec Tivela',
    conversions: [
      {
        href: '/memo',
        kicker: 'Mémo d’investissement',
        title: 'Poser le verdict avant le comité',
        body: 'Le mémo institutionnel calcule valorisation, coût tout compris et rendement indicatif, Maroc ↔ Émirats Arabes Unis.',
        cta: 'Ouvrir le mémo'
      },
      {
        href: '/off-market',
        kicker: 'Off-Market NDA',
        title: 'Lire le hors-marché sous NDA',
        body: 'La data room Tivela ouvre les dossiers signatures après accord de confidentialité, sans exposer l’adresse.',
        cta: 'Entrer dans la data room'
      }
    ],
    categories: {
      morocco: 'Maroc',
      uae: 'Émirats Arabes Unis',
      'tax-legal': 'Fiscalité & Juridique',
      investor: 'Stratégie Investisseur'
    } satisfies Record<GuideCategory, string>
  },
  en: {
    metaTitle: 'Morocco & UAE property guides — Tivela',
    metaDescription:
      'Tivela institutional guides: Morocco notary fees, ANCFCC title, Dubai DLD charges, Trakheesi and Madhmoun permits, AED 2m Golden Visa, Morocco ↔ UAE allocation.',
    eyebrow: 'Guides · Morocco ↔ United Arab Emirates',
    titleBefore: 'The questions that',
    titleAccent: 'secure',
    titleAfter: 'a purchase.',
    intro:
      'Six editorial guides for buyers and investors: tax, title, charges, advertising permits, Golden Visa and corridor allocation. Indicative figures, never contractual.',
    all: 'All guides',
    reading: 'min read',
    open: 'Read the guide',
    disclaimer:
      'Quoted prices, yields and schedules are indicative. They replace neither the notary, ANCFCC, DLD, nor tax advice.',
    next: 'Continue with Tivela',
    conversions: [
      {
        href: '/memo',
        kicker: 'Investment memo',
        title: 'Set the verdict before committee',
        body: 'The institutional memo computes valuation, all-in cost and indicative yield across Morocco ↔ United Arab Emirates.',
        cta: 'Open the memo'
      },
      {
        href: '/off-market',
        kicker: 'Off-Market NDA',
        title: 'Read off-market stock under NDA',
        body: 'The Tivela data room opens signature files after a confidentiality agreement, without exposing the address.',
        cta: 'Enter the data room'
      }
    ],
    categories: {
      morocco: 'Morocco',
      uae: 'United Arab Emirates',
      'tax-legal': 'Tax & Legal',
      investor: 'Investor Strategy'
    } satisfies Record<GuideCategory, string>
  },
  ar: {
    metaTitle: 'أدلة عقارية المغرب والإمارات — تيڤيلا',
    metaDescription:
      'ملفات تيڤيلا المؤسسية: رسوم التوثيق في المغرب، الرسم العقاري، رسوم دبي، تصاريح تراخيصي ومضمون، الإقامة الذهبية بمليوني درهم، مفاضلة المغرب والإمارات.',
    eyebrow: 'ملفات · المغرب ↔ الإمارات العربية المتحدة',
    titleBefore: 'الأسئلة التي',
    titleAccent: 'تؤمّن',
    titleAfter: 'عملية الشراء.',
    intro:
      'ستة ملفات تحريرية للمشترين والمستثمرين: الضريبة والرسم والرسوم وتصاريح الإعلان والإقامة الذهبية ومفاضلة الممر. أرقام إرشادية وغير تعاقدية.',
    all: 'كل الملفات',
    reading: 'دقيقة قراءة',
    open: 'اقرأ الملف',
    disclaimer:
      'الأسعار والعوائد والجداول المذكورة إرشادية. وهي لا تعوّض الموثق ولا المحافظة العقارية ولا دائرة الأراضي ولا الاستشارة الجبائية.',
    next: 'تابع مع تيڤيلا',
    conversions: [
      {
        href: '/memo',
        kicker: 'مذكرة الاستثمار',
        title: 'ضع الحكم قبل اللجنة',
        body: 'تحسب المذكرة المؤسسية التقييم والكلفة الإجمالية والعائد الإرشادي بين المغرب والإمارات العربية المتحدة.',
        cta: 'افتح المذكرة'
      },
      {
        href: '/off-market',
        kicker: 'خارج السوق · اتفاقية سرية',
        title: 'اقرأ خارج السوق بموجب اتفاقية سرية',
        body: 'تفتح غرفة بيانات تيڤيلا الملفات الموقّعة بعد اتفاق السرية، دون كشف العنوان.',
        cta: 'ادخل غرفة البيانات'
      }
    ],
    categories: {
      morocco: 'المغرب',
      uae: 'الإمارات العربية المتحدة',
      'tax-legal': 'الضريبة والقانون',
      investor: 'استراتيجية المستثمر'
    } satisfies Record<GuideCategory, string>
  }
} as const;

export const GUIDE_ARTICLE_COPY = {
  fr: {
    hub: 'Guides',
    takeaways: 'À retenir',
    faq: 'Questions fréquentes',
    related: 'Dossiers liés',
    updated: 'Mis à jour',
    reading: 'min de lecture',
    disclaimer:
      'Lecture indicative Tivela. Les barèmes, rendements et seuils peuvent évoluer. Demandez les pièces officielles avant tout engagement.',
    next: 'Poursuivre le dossier'
  },
  en: {
    hub: 'Guides',
    takeaways: 'Key takeaways',
    faq: 'Frequently asked questions',
    related: 'Related guides',
    updated: 'Updated',
    reading: 'min read',
    disclaimer:
      'Indicative Tivela reading. Schedules, yields and thresholds can change. Request the official documents before any commitment.',
    next: 'Continue the file'
  },
  ar: {
    hub: 'الأدلة',
    takeaways: 'ما يجب تذكّره',
    faq: 'أسئلة شائعة',
    related: 'ملفات ذات صلة',
    updated: 'آخر تحديث',
    reading: 'دقيقة قراءة',
    disclaimer:
      'قراءة تيڤيلا إرشادية. قد تتغير الجداول والعوائد والعتبات. اطلب الوثائق الرسمية قبل أي التزام.',
    next: 'تابع الملف'
  }
} as const;

export function guidesHubCopy(locale: GuideLocale) {
  return GUIDES_HUB_COPY[locale];
}

export function guideArticleCopy(locale: GuideLocale) {
  return GUIDE_ARTICLE_COPY[locale];
}
