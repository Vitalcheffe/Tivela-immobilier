export const DIASPORA_LOCALES = ['fr', 'en', 'ar'] as const;
export type DiasporaLocale = (typeof DIASPORA_LOCALES)[number];

export const DIASPORA_STEP_IDS = [
  'budget',
  'zone',
  'cost',
  'legal',
  'procuration',
  'signing',
  'after'
] as const;
export type DiasporaStepId = (typeof DIASPORA_STEP_IDS)[number];

export const DIASPORA_STORAGE_KEY = 'tivela-diaspora-progress';

export interface DiasporaSource {
  id: string;
  label: Record<DiasporaLocale, string>;
  href: string;
  dated: string;
}

export interface DiasporaFact {
  id: string;
  text: Record<DiasporaLocale, string>;
  sourceId: string;
}

export interface DiasporaLink {
  href: string;
  label: Record<DiasporaLocale, string>;
}

export interface DiasporaStep {
  id: DiasporaStepId;
  index: number;
  title: Record<DiasporaLocale, string>;
  facts: DiasporaFact[];
  links: DiasporaLink[];
  checks: { id: string; label: Record<DiasporaLocale, string> }[];
}

export const DIASPORA_SOURCES: Record<string, DiasporaSource> = {
  ocAccounts: {
    id: 'ocAccounts',
    label: {
      fr: 'Office des Changes, art. 228 — comptes en dirhams convertibles',
      en: 'Office des Changes, art. 228 — convertible dirham accounts',
      ar: 'مكتب الصرف، المادة 228 — حسابات الدرهم القابل للتحويل'
    },
    href: 'https://www.oc.gov.ma/fr/mre/ouverture-de-comptes-en-devises-et-ou-en-dirhams-convertibles',
    dated: '2026-01-01'
  },
  ocCredit: {
    id: 'ocCredit',
    label: {
      fr: 'Office des Changes, art. 202 — crédit en dirhams aux non-résidents, IGOC 2026',
      en: 'Office des Changes, art. 202 — dirham credit for non-residents, IGOC 2026',
      ar: 'مكتب الصرف، المادة 202 — قرض بالدرهم لغير المقيمين، تعليمة 2026'
    },
    href: 'https://www.oc.gov.ma/fr/personnes-morales/prets-au-profit-des-non-residents',
    dated: '2026-01-01'
  },
  ocCreditLegacy: {
    id: 'ocCreditLegacy',
    label: {
      fr: 'Office des Changes, page MRE art. 793 — apport 30 %, texte antérieur encore affiché',
      en: 'Office des Changes MRE page art. 793 — 30% down payment, earlier text still displayed',
      ar: 'صفحة مغاربة الخارج لدى مكتب الصرف، المادة 793 — دفعة 30٪، نص سابق ما زال معروضاً'
    },
    href: 'https://www.oc.gov.ma/fr/mre/credits-pour-lacquisition-ou-la-construction-de-biens-immeubles',
    dated: '2026-01-01'
  },
  ocTransfer: {
    id: 'ocTransfer',
    label: {
      fr: 'Office des Changes, art. 171 et 203 — garantie de transfert',
      en: 'Office des Changes, art. 171 and 203 — transfer guarantee',
      ar: 'مكتب الصرف، المادتان 171 و203 — ضمان التحويل'
    },
    href: 'https://www.oc.gov.ma/fr/marocains-residents-a-l-etranger/marocains-residents-a-l-etranger-realisation-de-l',
    dated: '2026-01-01'
  },
  bamIpai: {
    id: 'bamIpai',
    label: {
      fr: 'Bank Al-Maghrib — IPAI T3 2026, publié le 20 novembre 2026',
      en: 'Bank Al-Maghrib — IPAI Q3 2026, published 20 November 2026',
      ar: 'بنك المغرب — مؤشر أسعار الأصول العقارية للفصل الثالث 2026، نُشر في 20 نوفمبر 2026'
    },
    href: 'https://www.bkam.ma/Statistiques/Prix/Indice-des-prix-des-actifs-immobiliers',
    dated: '2026-11-20'
  },
  bamCouncil: {
    id: 'bamCouncil',
    label: {
      fr: 'Bank Al-Maghrib — Conseil du 15 décembre 2026',
      en: 'Bank Al-Maghrib — Board meeting of 15 December 2026',
      ar: 'بنك المغرب — مجلس 15 ديسمبر 2026'
    },
    href: 'https://www.bkam.ma/Politique-monetaire/Cadre-strategique/Decision-de-la-politique-monetaire/Communiques-de-presse',
    dated: '2026-12-15'
  },
  dgiRegistration: {
    id: 'dgiRegistration',
    label: {
      fr: 'DGI — droits d’enregistrement, CGI art. 133',
      en: 'DGI — registration duties, CGI art. 133',
      ar: 'المديرية العامة للضرائب — رسوم التسجيل، المادة 133'
    },
    href: 'https://tax.gov.ma/wps/portal/DGI/Vos-impots-procedures/Droits-d_enregistrement/',
    dated: '2026-01-01'
  },
  dgiRent: {
    id: 'dgiRent',
    label: {
      fr: 'DGI — revenus fonciers, impôt sur le revenu',
      en: 'DGI — rental income, income tax',
      ar: 'المديرية العامة للضرائب — المداخيل العقارية والضريبة على الدخل'
    },
    href: 'https://www.tax.gov.ma/wps/portal/DGI/Vos-impots-procedures/Impots-sur-le-revenu',
    dated: '2026-01-01'
  },
  ancfccCert: {
    id: 'ancfccCert',
    label: {
      fr: 'ANCFCC — certificat de propriété en ligne',
      en: 'ANCFCC — online ownership certificate',
      ar: 'الوكالة الوطنية للمحافظة العقارية — شهادة الملكية عبر الإنترنت'
    },
    href: 'https://www.ancfcc.gov.ma/CertificatPropriete',
    dated: '2026-01-01'
  },
  ancfccProducts: {
    id: 'ancfccProducts',
    label: {
      fr: 'ANCFCC — certificat de propriété, situation juridique du titre',
      en: 'ANCFCC — ownership certificate, legal status of the title',
      ar: 'الوكالة الوطنية للمحافظة العقارية — شهادة الملكية والوضعية القانونية للرسم'
    },
    href: 'https://www.ancfcc.gov.ma/ProduitsServices/',
    dated: '2026-01-01'
  },
  consulatPoa: {
    id: 'consulatPoa',
    label: {
      fr: 'Consulat.ma — procuration immobilière, loi 69-16 depuis le 14 septembre 2017',
      en: 'Consulat.ma — property power of attorney, law 69-16 since 14 September 2017',
      ar: 'القنصلية — وكالة المعاملات العقارية، القانون 69-16 منذ 14 سبتمبر 2017'
    },
    href: 'https://www.consulat.ma/fr/procuration-pour-transactions-immobilieres',
    dated: '2017-09-14'
  },
  dldTransfer: {
    id: 'dldTransfer',
    label: {
      fr: 'Dubai Land Department — enregistrement de vente',
      en: 'Dubai Land Department — sale registration',
      ar: 'دائرة الأراضي والأملاك في دبي — تسجيل البيع'
    },
    href: 'https://dubailand.gov.ae/en/eservices/property-sale-registration',
    dated: '2013-01-01'
  },
  cbuaeLtv: {
    id: 'cbuaeLtv',
    label: {
      fr: 'Banque centrale des EAU — plafonds LTV, circulaire 31/2013 en vigueur',
      en: 'Central Bank of the UAE — LTV caps, Circular 31/2013 in force',
      ar: 'مصرف الإمارات المركزي — سقوف نسبة القرض إلى القيمة، التعميم 31/2013 الساري'
    },
    href: 'https://rulebook.centralbank.ae/en/rulebook/article-3-important-ratios',
    dated: '2020-04-08'
  }
};

export const DIASPORA_STEPS: DiasporaStep[] = [
  {
    id: 'budget',
    index: 1,
    title: {
      fr: 'Budget et financement',
      en: 'Budget and financing',
      ar: 'الميزانية والتمويل'
    },
    facts: [
      {
        id: 'convertible-account',
        sourceId: 'ocAccounts',
        text: {
          fr: 'Les banques peuvent ouvrir un compte en devises ou en dirhams convertibles au nom d’un Marocain résidant à l’étranger. Le compte ne doit pas être débiteur. Il se crédite notamment par virement depuis l’étranger.',
          en: 'Banks may open a foreign-currency or convertible-dirham account for a Moroccan living abroad. The account must not go into debit. It is credited mainly by transfer from abroad.',
          ar: 'يجوز للبنوك فتح حساب بالعملات أو بالدرهم القابل للتحويل باسم مغربي مقيم بالخارج. لا يجوز أن يكون الحساب مديناً. ويُغذّى أساساً بتحويل من الخارج.'
        }
      },
      {
        id: 'credit-2026',
        sourceId: 'ocCredit',
        text: {
          fr: 'L’IGOC 2026, article 202, autorise un crédit en dirhams jusqu’à 80 % du prix pour un MRE ou un étranger non-résident. Le reliquat se règle selon l’article 11. Le crédit d’un MRE est logé sur un compte en dirhams à son nom.',
          en: 'IGOC 2026 article 202 allows a dirham loan of up to 80% of the price for an MRE or a non-resident foreigner. The balance is paid under article 11. An MRE loan is lodged in a dirham account in that person’s name.',
          ar: 'تجيز المادة 202 من تعليمة 2026 قرضاً بالدرهم في حدود 80٪ من الثمن لمغربي مقيم بالخارج أو لأجنبي غير مقيم. ويُسدَّد الباقي وفق المادة 11. ويُودع قرض المغربي المقيم بالخارج في حساب بالدرهم باسمه.'
        }
      },
      {
        id: 'credit-legacy',
        sourceId: 'ocCreditLegacy',
        text: {
          fr: 'La page MRE de l’Office des Changes affiche encore l’article 793 : apport minimum de 30 % en devises. La banque confirme le texte applicable au dossier.',
          en: 'The Office des Changes MRE page still shows article 793: a minimum 30% foreign-currency down payment. The bank confirms which text applies to the file.',
          ar: 'ما زالت صفحة مغاربة الخارج لدى مكتب الصرف تعرض المادة 793: دفعة دنيا 30٪ بالعملات. ويؤكد البنك النص المطبق على الملف.'
        }
      },
      {
        id: 'bam-council',
        sourceId: 'bamCouncil',
        text: {
          fr: 'Bank Al-Maghrib a tenu son Conseil le 15 décembre 2026. Le taux d’un crédit habitat reste celui de l’offre écrite de la banque, pas un taux Tivela.',
          en: 'Bank Al-Maghrib held its Board on 15 December 2026. A housing-loan rate remains the bank’s written offer, not a Tivela rate.',
          ar: 'عقد بنك المغرب مجلسه في 15 ديسمبر 2026. ويبقى سعر قرض السكن هو عرض البنك المكتوب، لا سعراً تضعه تيڤيلا.'
        }
      },
      {
        id: 'uae-ltv',
        sourceId: 'cbuaeLtv',
        text: {
          fr: 'Aux EAU, la circulaire 31/2013 plafonne le LTV d’un expatrié à 80 % pour un premier logement jusqu’à 5 millions AED, 60 % pour un bien suivant ou d’investissement, et 50 % en off-plan. Durée maximale 25 ans. Endettement maximal 50 %.',
          en: 'In the UAE, Circular 31/2013 caps an expatriate LTV at 80% for a first home up to AED 5 million, 60% for a subsequent or investment property, and 50% off-plan. Maximum tenor 25 years. Maximum debt burden 50%.',
          ar: 'في الإمارات، يحدد التعميم 31/2013 نسبة القرض إلى القيمة للمقيم الوافد بـ 80٪ لأول مسكن حتى 5 ملايين درهم، و60٪ لعقار لاحق أو استثماري، و50٪ على الخارطة. المدة القصوى 25 سنة. ونسبة الدين القصوى 50٪.'
        }
      }
    ],
    links: [
      { href: '/simulateur?tab=credit', label: { fr: 'Simulateur crédit', en: 'Credit simulator', ar: 'محاكي القرض' } },
      { href: '/simulateur', label: { fr: 'Simulateur', en: 'Simulator', ar: 'المحاكي' } }
    ],
    checks: [
      {
        id: 'trace-fx',
        label: {
          fr: 'Les fonds d’achat passeront par un virement ou un compte convertible, avec justificatif conservé.',
          en: 'Purchase funds will move by transfer or a convertible account, with the proof kept.',
          ar: 'ستمر أموال الشراء بتحويل أو بحساب قابل للتحويل، مع الاحتفاظ بالإثبات.'
        }
      },
      {
        id: 'bank-offer',
        label: {
          fr: 'Si un crédit est envisagé, seule l’offre écrite de la banque fixe le taux et la quotité.',
          en: 'If a loan is planned, only the bank’s written offer sets the rate and the share financed.',
          ar: 'إذا كان القرض مطروحاً، فعرض البنك المكتوب وحده يحدد السعر ونسبة التمويل.'
        }
      }
    ]
  },
  {
    id: 'zone',
    index: 2,
    title: {
      fr: 'Choix de zone',
      en: 'Zone choice',
      ar: 'اختيار المنطقة'
    },
    facts: [
      {
        id: 'ipai-not-price',
        sourceId: 'bamIpai',
        text: {
          fr: 'L’IPAI T3 2026, publié par Bank Al-Maghrib le 20 novembre 2026, mesure le mouvement des prix : +0,1 % sur le trimestre, −0,2 % sur un an. Il ne donne pas le dirham au m². Les médianes de zone ci-dessous sont des agrégats Tivela publiés.',
          en: 'IPAI Q3 2026, published by Bank Al-Maghrib on 20 November 2026, measures price movement: +0.1% on the quarter, −0.2% year on year. It does not give the dirham per sqm. Zone medians below are published Tivela aggregates.',
          ar: 'يقيس مؤشر بنك المغرب للفصل الثالث 2026، المنشور في 20 نوفمبر 2026، حركة الأسعار: +0.1٪ فصلياً و−0.2٪ سنوياً. ولا يعطي الدرهم للمتر. ووسطاء المناطق أدناه تجميعات تيڤيلا المنشورة.'
        }
      }
    ],
    links: [
      { href: '/carte', label: { fr: 'Carte', en: 'Map', ar: 'الخريطة' } },
      { href: '/match', label: { fr: 'Match', en: 'Match', ar: 'ماتش' } },
      { href: '/marche', label: { fr: 'Guides marché', en: 'Market guides', ar: 'أدلة السوق' } }
    ],
    checks: [
      {
        id: 'zone-picked',
        label: {
          fr: 'Une zone publiée est retenue, avec médiane, échantillon et rendement lus sur la ligne.',
          en: 'A published zone is kept, with median, sample and yield read on the row.',
          ar: 'اختيرت منطقة منشورة، مع قراءة الوسيط والعينة والعائد على السطر.'
        }
      }
    ]
  },
  {
    id: 'cost',
    index: 3,
    title: {
      fr: 'Coût réel',
      en: 'True cost',
      ar: 'التكلفة الحقيقية'
    },
    facts: [
      {
        id: 'dgi-4',
        sourceId: 'dgiRegistration',
        text: {
          fr: 'Au Maroc, l’acquisition d’un local construit est enregistrée à 4 %. Un terrain nu est à 5 %. Un droit supplémentaire de 2 % s’applique si le prix dépasse 300 000 MAD et que le paiement n’emprunte pas les modes prévus. Les droits se paient dans les 30 jours de l’acte.',
          en: 'In Morocco, buying a built unit is registered at 4%. Bare land is 5%. An extra 2% applies if the price exceeds MAD 300,000 and payment does not use the prescribed methods. Duties are paid within 30 days of the deed.',
          ar: 'في المغرب، يُسجَّل اقتناء محل مبني بنسبة 4٪. والأرض العارية بنسبة 5٪. وتُضاف 2٪ إذا تجاوز الثمن 300 ألف درهم ولم يتم الأداء بالوسائل المقررة. وتُؤدى الرسوم خلال 30 يوماً من العقد.'
        }
      },
      {
        id: 'dld-4',
        sourceId: 'dldTransfer',
        text: {
          fr: 'À Dubaï, l’enregistrement de vente est de 4 % de la valeur, plus les frais de trustee du barème Tivela. Pour un autre émirat sans barème unique publié ici, le simulateur reste éditable.',
          en: 'In Dubai, sale registration is 4% of value, plus the trustee fee on the Tivela schedule. For another emirate with no single published schedule here, the simulator stays editable.',
          ar: 'في دبي، تسجيل البيع 4٪ من القيمة، مع رسوم الأمين وفق جدول تيڤيلا. ولإمارة أخرى بلا جدول موحّد منشور هنا، يبقى المحاكي قابلاً للتعديل.'
        }
      }
    ],
    links: [
      { href: '/simulateur', label: { fr: 'Simulateur ligne à ligne', en: 'Line-by-line simulator', ar: 'المحاكي سطراً بسطر' } },
      { href: '/memo', label: { fr: 'Mémo', en: 'Memo', ar: 'المذكرة' } }
    ],
    checks: [
      {
        id: 'fees-read',
        label: {
          fr: 'Le total d’acquisition a été lu ligne à ligne, hors commission d’agence et hors crédit.',
          en: 'The acquisition total was read line by line, excluding agency commission and credit.',
          ar: 'قُرئ مجموع الاقتناء سطراً بسطر، دون عمولة الوكالة ودون القرض.'
        }
      }
    ]
  },
  {
    id: 'legal',
    index: 4,
    title: {
      fr: 'Contrôles juridiques',
      en: 'Legal checks',
      ar: 'المراجعات القانونية'
    },
    facts: [
      {
        id: 'title-cert',
        sourceId: 'ancfccCert',
        text: {
          fr: 'L’ANCFCC délivre le certificat de propriété en ligne. Le certificat atteste la situation juridique du titre au moment de la demande : titulaire, charges, inscriptions.',
          en: 'ANCFCC issues the ownership certificate online. The certificate states the legal position of the title at the request date: holder, charges, inscriptions.',
          ar: 'تصدر الوكالة الوطنية للمحافظة العقارية شهادة الملكية عبر الإنترنت. وتشهد الشهادة بالوضعية القانونية للرسم عند الطلب: المالك والتحملات والتقييدات.'
        }
      },
      {
        id: 'title-force',
        sourceId: 'ancfccProducts',
        text: {
          fr: 'Le certificat de propriété atteste la situation juridique et matérielle de l’immeuble. Un bien non immatriculé ne se lit pas comme un titre foncier. Aucun versement avant lecture du certificat avec le notaire.',
          en: 'The ownership certificate states the legal and physical position of the property. An unregistered property is not read as a land title. No payment before the notary reads the certificate.',
          ar: 'تشهد شهادة الملكية بالوضعية القانونية والمادية للعقار. والعقار غير المحفظ لا يُقرأ كرسم عقاري. ولا دفع قبل أن يقرأ الموثق الشهادة.'
        }
      }
    ],
    links: [
      { href: '/guides', label: { fr: 'Guides titre et frais', en: 'Title and fee guides', ar: 'أدلة الرسم والرسوم' } }
    ],
    checks: [
      {
        id: 'cert-ordered',
        label: {
          fr: 'Un certificat de propriété récent est demandé, ou le dossier UAE équivalent (titre / Oqood) est identifié.',
          en: 'A recent ownership certificate is requested, or the UAE equivalent file (title / Oqood) is identified.',
          ar: 'طُلبت شهادة ملكية حديثة، أو حُدد الملف الإماراتي المقابل (سند / عقود).'
        }
      },
      {
        id: 'no-deposit',
        label: {
          fr: 'Aucun acompte n’est versé avant cette lecture.',
          en: 'No deposit is paid before that reading.',
          ar: 'لا يُدفع أي تسبيق قبل هذه القراءة.'
        }
      }
    ]
  },
  {
    id: 'procuration',
    index: 5,
    title: {
      fr: 'Procuration',
      en: 'Power of attorney',
      ar: 'الوكالة'
    },
    facts: [
      {
        id: 'law-69-16',
        sourceId: 'consulatPoa',
        text: {
          fr: 'Depuis le 14 septembre 2017, une procuration immobilière sous seing privé légalisée n’est plus acceptée par l’ANCFCC. L’acte doit être rédigé par un notaire, un adoul ou un avocat. La simple légalisation de signature au consulat ne suffit pas.',
          en: 'Since 14 September 2017, ANCFCC no longer accepts a privately signed property power of attorney that was only legalised. The deed must be drawn by a notary, an adoul or a lawyer. Consular signature legalisation alone is not enough.',
          ar: 'منذ 14 سبتمبر 2017 لم تعد الوكالة العقارية العرفية المصادق عليها مقبولة لدى المحافظة العقارية. ويجب أن يحرر العقد موثق أو عدول أو محام. والمصادقة القنصلية على التوقيع وحدها لا تكفي.'
        }
      }
    ],
    links: [
      { href: '/contact', label: { fr: 'Écrire à Tivela', en: 'Write to Tivela', ar: 'مراسلة تيڤيلا' } }
    ],
    checks: [
      {
        id: 'poa-form',
        label: {
          fr: 'Si la signature se fait à distance, la procuration sera un acte authentique, avec identité complète du mandataire et désignation du bien.',
          en: 'If signing is remote, the power of attorney will be an authentic deed, with the agent’s full identity and the property named.',
          ar: 'إذا تم التوقيع عن بعد، تكون الوكالة عقداً رسمياً، مع هوية الوكيل كاملة وتعيين العقار.'
        }
      }
    ]
  },
  {
    id: 'signing',
    index: 6,
    title: {
      fr: 'Signature et notaire',
      en: 'Signing and notary',
      ar: 'التوقيع والموثق'
    },
    facts: [
      {
        id: 'register-30',
        sourceId: 'dgiRegistration',
        text: {
          fr: 'L’acte de mutation immobilière s’enregistre. Les droits sont dus dans les 30 jours. Sans enregistrement, la conservation foncière n’inscrit pas la mutation.',
          en: 'The property transfer deed is registered. Duties are due within 30 days. Without registration, the land registry does not inscribe the transfer.',
          ar: 'يُسجَّل عقد نقل الملكية العقارية. وتستحق الرسوم خلال 30 يوماً. ودون تسجيل لا تقيّد المحافظة العقارية النقل.'
        }
      },
      {
        id: 'dld-sign',
        sourceId: 'dldTransfer',
        text: {
          fr: 'À Dubaï, le transfert s’enregistre auprès du Dubai Land Department. Tivela ne fixe aucun délai de signature.',
          en: 'In Dubai, the transfer is registered with the Dubai Land Department. Tivela sets no signing deadline.',
          ar: 'في دبي يُسجَّل النقل لدى دائرة الأراضي والأملاك. ولا تحدد تيڤيلا أي أجل للتوقيع.'
        }
      }
    ],
    links: [
      { href: '/simulateur', label: { fr: 'Relire les frais', en: 'Reread the fees', ar: 'إعادة قراءة الرسوم' } }
    ],
    checks: [
      {
        id: 'notary-named',
        label: {
          fr: 'Le notaire ou le trustee est nommé, et le décompte définitif vient de lui.',
          en: 'The notary or trustee is named, and the final statement comes from them.',
          ar: 'سُمّي الموثق أو الأمين، ويصدر الكشف النهائي عنه.'
        }
      }
    ]
  },
  {
    id: 'after',
    index: 7,
    title: {
      fr: 'Après l’achat',
      en: 'After purchase',
      ar: 'بعد الشراء'
    },
    facts: [
      {
        id: 'rent-tax',
        sourceId: 'dgiRent',
        text: {
          fr: 'Au Maroc, les loyers sont des revenus fonciers. Le revenu net imposable des immeubles loués s’obtient après un abattement de 40 % sur le brut. Une retenue de 10 % ou 15 % peut s’appliquer selon le débiteur, avec option pour un taux libératoire de 20 % dans les cas prévus.',
          en: 'In Morocco, rents are rental income. Taxable net income on let buildings is gross rent after a 40% allowance. A 10% or 15% withholding may apply depending on the payer, with an option for a 20% final levy in the cases provided.',
          ar: 'في المغرب تُعد الأكرية مداخيل عقارية. ويُحصل الدخل الصافي الخاضع للضريبة بعد خصم 40٪ من الخام. وقد تُقتطع 10٪ أو 15٪ حسب المدين، مع خيار سعر محرر قدره 20٪ في الحالات المقررة.'
        }
      },
      {
        id: 'retransfer',
        sourceId: 'ocTransfer',
        text: {
          fr: 'Si l’investissement a été financé en devises, le régime de convertibilité garantit le transfert des revenus et du produit de cession. À la revente d’un bien financé par crédit en dirhams, le transférable couvre l’apport initial en devises, les remboursements en devises et la plus-value, pièces à l’appui.',
          en: 'If the investment was financed in foreign currency, the convertibility regime guarantees transfer of income and sale proceeds. On resale of a property financed by a dirham loan, the transferable amount covers the initial foreign-currency down payment, repayments made in foreign currency, and the capital gain, with supporting documents.',
          ar: 'إذا مُوّل الاستثمار بالعملات، يضمن نظام التحويل تحويل المداخيل ومحصول التفويت. وعند إعادة بيع عقار مموّل بقرض بالدرهم، يشمل المبلغ القابل للتحويل الدفعة الأولى بالعملات والتسديدات بالعملات وفائض القيمة، مع الوثائق.'
        }
      }
    ],
    links: [
      { href: '/investir', label: { fr: 'Calculateur investisseur', en: 'Investor calculator', ar: 'حاسبة المستثمر' } },
      { href: '/memo', label: { fr: 'Mémo', en: 'Memo', ar: 'المذكرة' } }
    ],
    checks: [
      {
        id: 'keep-proofs',
        label: {
          fr: 'Les preuves de financement en devises, l’acte d’achat et les quittances fiscales sont conservés pour une revente ultérieure.',
          en: 'Foreign-currency funding proofs, the purchase deed and tax receipts are kept for a later sale.',
          ar: 'تُحفظ إثباتات التمويل بالعملات وعقد الشراء وصولات الضرائب لإعادة بيع لاحقة.'
        }
      }
    ]
  }
];

export function diasporaStepById(id: string): DiasporaStep | undefined {
  return DIASPORA_STEPS.find((step) => step.id === id);
}

export function isDiasporaStepId(value: string): value is DiasporaStepId {
  return (DIASPORA_STEP_IDS as readonly string[]).includes(value);
}

export function diasporaSource(id: string): DiasporaSource | undefined {
  return DIASPORA_SOURCES[id];
}
