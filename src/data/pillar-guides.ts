import type { Guide } from './guides';

const L = (fr: string, en: string, ar: string) => ({ fr, en, ar });

export const PILLAR_GUIDES: Guide[] = [
  {
    slug: 'acheter-au-maroc-mre-etrangers',
    categories: ['morocco', 'investor'],
    readingMinutes: 9,
    published: '2026-12-30',
    updated: '2026-12-30',
    image: '/media/editorial/morocco-riad.webp',
    imageAlt: L('Riad au Maroc', 'Riad in Morocco', 'رياض في المغرب'),
    title: L('Acheter au Maroc : parcours MRE et acheteur étranger', 'Buying in Morocco: MRE and foreign-buyer path', 'الشراء في المغرب: مسار المغاربة بالخارج والمشتري الأجنبي'),
    dek: L(
      'Ordre des vérifications avant acompte : titre, vendeur, frais et financement. Les prix restent indicatifs.',
      'Check order before a deposit: title, seller, fees and financing. Prices stay indicative.',
      'ترتيب التحقق قبل العربون: الرسم والبائع والرسوم والتمويل. تبقى الأسعار إرشادية.'
    ),
    metaTitle: L('Acheter au Maroc MRE et étrangers | Tivela', 'Buying in Morocco as an MRE or foreigner | Tivela', 'الشراء في المغرب للمغاربة بالخارج والأجانب | تيڤيلا'),
    metaDescription: L(
      'Parcours d’achat au Maroc pour MRE et acheteurs étrangers : titre ANCFCC, frais et points de contrôle.',
      'Morocco buying path for MREs and foreign buyers: ANCFCC title, fees and checkpoints.',
      'مسار الشراء في المغرب: الرسم العقاري والرسوم ونقاط التحقق.'
    ),
    takeaways: [
      L('Le titre et l’identité du vendeur se vérifient avant tout acompte.', 'Title and seller identity are checked before any deposit.', 'يُتحقق من الرسم وهوية البائع قبل أي عربون.'),
      L('Les frais d’acquisition marocains se lisent autour de 6,6 %, à confirmer chez le notaire.', 'Moroccan acquisition costs are read around 6.6%, to be confirmed with the notary.', 'تُقرأ رسوم الاقتناء في المغرب حول 6.6٪، مع تأكيد لدى الموثق.')
    ],
    sections: [
      {
        id: 'ordre',
        heading: L('Ordre utile', 'Useful order', 'الترتيب المفيد'),
        paragraphs: [
          L(
            'Commencez par la zone et le budget tout compris, puis le certificat de propriété, puis le compromis. Un MRE et un acheteur étranger suivent le même ordre de preuve.',
            'Start with the zone and the all-in budget, then the property certificate, then the preliminary contract. An MRE and a foreign buyer follow the same proof order.',
            'ابدأ بالمنطقة والميزانية الشاملة، ثم شهادة الملكية، ثم الوعد بالبيع.'
          )
        ]
      }
    ],
    faq: [
      {
        q: L('Un étranger peut-il acheter au Maroc ?', 'Can a foreigner buy in Morocco?', 'هل يمكن لأجنبي الشراء في المغرب؟'),
        a: L('Oui pour un bien urbain, sous réserve du titre, du financement et des règles de change. Ce guide n’est pas un avis juridique.', 'Yes for an urban property, subject to title, financing and exchange rules. This guide is not legal advice.', 'نعم لعقار حضري، وفق الرسم والتمويل وقواعد الصرف. هذا الدليل ليس رأياً قانونياً.')
      }
    ],
    conversions: [
      {
        href: '/profils/mre',
        kicker: L('Profil', 'Profile', 'ملف'),
        title: L('Hub MRE', 'MRE hub', 'محور المغاربة بالخارج'),
        body: L('Médianes des zones marocaines publiées.', 'Medians of published Moroccan zones.', 'متوسطات المناطق المغربية المنشورة.'),
        cta: L('Ouvrir', 'Open', 'افتح')
      }
    ],
    related: ['frais-notaire-maroc-eviter-pieges', 'verifier-titre-foncier-ancfcc-maroc']
  },
  {
    slug: 'financement-immobilier-maroc-dubai',
    categories: ['investor', 'tax-legal'],
    readingMinutes: 8,
    published: '2026-12-30',
    updated: '2026-12-30',
    image: '/media/editorial/dubai-palm.webp',
    imageAlt: L('Front de mer à Dubaï', 'Dubai waterfront', 'واجهة دبي البحرية'),
    title: L('Financer un achat au Maroc ou à Dubaï', 'Financing a purchase in Morocco or Dubai', 'تمويل شراء في المغرب أو دبي'),
    dek: L(
      'Le crédit dépend de la banque, du profil et du bien. Tivela ne prête pas et ne garantit aucun taux.',
      'Credit depends on the bank, the profile and the property. Tivela does not lend or guarantee a rate.',
      'يعتمد القرض على البنك والملف والعقار. تيڤيلا لا تقرض ولا تضمن أي نسبة.'
    ),
    metaTitle: L('Financement immobilier Maroc et Dubaï | Tivela', 'Morocco and Dubai property financing | Tivela', 'تمويل عقاري في المغرب ودبي | تيڤيلا'),
    metaDescription: L(
      'Ce qu’un acheteur prépare avant une demande de crédit au Maroc ou à Dubaï. Aucun taux n’est garanti.',
      'What a buyer prepares before a mortgage request in Morocco or Dubai. No rate is guaranteed.',
      'ما يجهّزه المشتري قبل طلب قرض في المغرب أو دبي. لا نسبة مضمونة.'
    ),
    takeaways: [
      L('Le simulateur donne une enveloppe indicative, pas une offre de prêt.', 'The simulator gives an indicative envelope, not a loan offer.', 'يعطي المحاكي ظرفاً إرشادياً لا عرض قرض.')
    ],
    sections: [
      {
        id: 'pieces',
        heading: L('Pièces et lecture', 'Documents and reading', 'الوثائق والقراءة'),
        paragraphs: [
          L(
            'Préparez revenus, apport, titre visé et calendrier de paiement si le bien est off-plan. La banque décide seule.',
            'Prepare income, deposit, the target title and the payment calendar if the home is off-plan. The bank decides alone.',
            'جهّز الدخل والمساهمة والرسم وجدول الدفع إذا كان العقار على الخارطة. البنك يقرر وحده.'
          )
        ]
      }
    ],
    faq: [
      {
        q: L('Tivela accorde-t-elle un crédit ?', 'Does Tivela grant a loan?', 'هل تمنح تيڤيلا قرضاً؟'),
        a: L('Non. Le simulateur aide à lire une mensualité indicative.', 'No. The simulator helps read an indicative instalment.', 'لا. يساعد المحاكي على قراءة قسط إرشادي.')
      }
    ],
    conversions: [
      {
        href: '/simulateur',
        kicker: L('Outil', 'Tool', 'أداة'),
        title: L('Simulateur', 'Simulator', 'المحاكي'),
        body: L('Crédit MRE et frais, chiffres indicatifs.', 'MRE credit and fees, indicative figures.', 'قرض المغاربة بالخارج والرسوم، أرقام إرشادية.'),
        cta: L('Ouvrir', 'Open', 'افتح')
      }
    ],
    related: ['acheter-au-maroc-mre-etrangers', 'service-charges-dld-dubai-frais-caches']
  }
];
