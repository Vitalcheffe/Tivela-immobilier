/**
 * Hub éditorial Tivela — dossiers SEO / GEO Maroc ↔ Émirats Arabes Unis.
 * Chiffres indicatifs 2026, alignés sur le simulateur Tivela. Ce n’est pas un avis juridique.
 */

import { routing, type Locale } from '@/i18n/routing';
import { PILLAR_GUIDES } from './pillar-guides';

export type GuideLocale = Locale;
export type GuideCategory = 'morocco' | 'uae' | 'tax-legal' | 'investor';

export interface GuideLocalized {
  fr: string;
  en: string;
  ar: string;
}

export interface GuideTable {
  caption: GuideLocalized;
  headers: GuideLocalized[];
  rows: GuideLocalized[][];
}

export interface GuideSection {
  id: string;
  heading: GuideLocalized;
  paragraphs: GuideLocalized[];
  bullets?: GuideLocalized[];
  table?: GuideTable;
}

export interface GuideFaq {
  q: GuideLocalized;
  a: GuideLocalized;
}

export interface GuideConversion {
  href: string;
  kicker: GuideLocalized;
  title: GuideLocalized;
  body: GuideLocalized;
  cta: GuideLocalized;
}

export interface Guide {
  slug: string;
  categories: GuideCategory[];
  readingMinutes: number;
  published: string;
  updated: string;
  image: string;
  imageAlt: GuideLocalized;
  title: GuideLocalized;
  dek: GuideLocalized;
  metaTitle: GuideLocalized;
  metaDescription: GuideLocalized;
  takeaways: GuideLocalized[];
  sections: GuideSection[];
  faq: GuideFaq[];
  conversions: GuideConversion[];
  related: string[];
}

export const GUIDE_CATEGORIES: GuideCategory[] = ['morocco', 'uae', 'tax-legal', 'investor'];

export const GUIDE_SLUGS = [
  'frais-notaire-maroc-eviter-pieges',
  'verifier-titre-foncier-ancfcc-maroc',
  'service-charges-dld-dubai-frais-caches',
  'anti-fausses-annonces-trakheesi-madhmoun-eau',
  'golden-visa-eau-2m-aed-dubai-abu-dhabi-rak',
  'investir-maroc-vs-emirats-rendement-net-2026'
] as const;

export type GuideSlug = (typeof GUIDE_SLUGS)[number];

const L = (fr: string, en: string, ar: string): GuideLocalized => ({ fr, en, ar });

export function asGuideLocale(locale: string): GuideLocale {
  return routing.locales.includes(locale as Locale) ? (locale as GuideLocale) : 'fr';
}

export function locGuide(locale: GuideLocale, value: GuideLocalized): string {
  return value[locale];
}

export function guidePath(slug: string): string {
  return `/guides/${slug}`;
}

export const GUIDES: Guide[] = [
  {
    slug: 'frais-notaire-maroc-eviter-pieges',
    categories: ['morocco', 'tax-legal'],
    readingMinutes: 11,
    published: '2026-03-12',
    updated: '2026-12-18',
    image: '/media/editorial/interior-kitchen-oak.jpg',
    imageAlt: L(
      'Cuisine contemporaine baignée de lumière, lecture patrimoniale d’un logement au Maroc',
      'Sunlit contemporary kitchen, a wealth reading of a Moroccan home',
      'مطبخ معاصر مضاء، قراءة ثروة لمسكن في المغرب'
    ),
    title: L(
      'Frais de notaire & fiscalité réelle au Maroc (6,6 %) : comprendre chaque ligne et sécuriser sa transaction',
      'Morocco notary fees and real tax (6.6%): read every line and secure the transaction',
      'رسوم التوثيق والجباية الفعلية في المغرب (6,6٪): فهم كل بند وتأمين الصفقة'
    ),
    dek: L(
      'Le « 6,6 % » n’est pas un honoraire unique. C’est une enveloppe : droits d’enregistrement, conservation foncière, honoraires, TVA et débours. Voici comment lire chaque ligne avant de verser un acompte.',
      'The “6.6%” figure is not a single notary fee. It is an envelope: registration duty, land registry, fees, VAT and disbursements. Here is how to read each line before paying a deposit.',
      'رقم «6,6٪» ليس أتعاباً واحدة. إنه غلاف: رسوم التسجيل والمحافظة العقارية والأتعاب والضريبة والمصاريف. إليك كيف تقرأ كل بند قبل دفع العربون.'
    ),
    metaTitle: L(
      'Frais de notaire Maroc 6,6 % : chaque ligne, pièges et simulateur | Tivela',
      'Morocco notary fees 6.6%: every line, traps and simulator | Tivela',
      'رسوم التوثيق في المغرب 6,6٪: كل بند والمخاطر والمحاكي | تيڤيلا'
    ),
    metaDescription: L(
      'Décomposition des frais d’acquisition au Maroc : 4 % d’enregistrement, 1,5 % de conservation foncière, honoraires + TVA, risques de sous-déclaration. Calcul indicatif Tivela.',
      'Morocco acquisition-cost breakdown: 4% registration, 1.5% land registry, notary fees + VAT, under-declaration risk. Indicative Tivela calculation.',
      'تفصيل تكاليف الاقتناء في المغرب: 4٪ تسجيل، 1,5٪ محافظة عقارية، أتعاب + ضريبة، مخاطر التصريح الناقص. حساب تيڤيلا إرشادي.'
    ),
    takeaways: [
      L(
        'Pour un logement, les droits d’enregistrement (4 %) et la conservation foncière (1,5 % + droit fixe) forment le socle. Les honoraires du notaire ne sont qu’une partie de la facture.',
        'For a dwelling, registration duty (4%) and land registry (1.5% + fixed fee) form the base. Notary fees are only one slice of the bill.',
        'بالنسبة للمسكن، رسوم التسجيل (4٪) والمحافظة العقارية (1,5٪ + رسم ثابت) تشكّل الأساس. أتعاب الموثق ليست سوى جزء من الفاتورة.'
      ),
      L(
        'Vers 1 million de dirhams, l’enveloppe Tivela se situe autour de 6,6 % du prix, hors crédit, hors commission d’agence. Demandez toujours un décompte écrit.',
        'Around MAD 1 million, the Tivela envelope sits near 6.6% of the price, excluding mortgage and agency commission. Always ask for a written statement.',
        'عند نحو مليون درهم، يقع غلاف تيڤيلا حول 6,6٪ من الثمن، دون القرض ودون عمولة الوكالة. اطلب دائماً كشفاً مكتوباً.'
      ),
      L(
        'Sous-déclarer le prix pour « économiser » les droits crée un risque fiscal, bancaire et de plus-value à la revente. Le prix de l’acte doit être le prix réel.',
        'Under-declaring the price to “save” duty creates tax, banking and resale capital-gains risk. The deed price must be the real price.',
        'التصريح بثمن أقل «لتوفير» الرسوم يخلق مخاطر جبائية ومصرفية وعلى فائض القيمة عند إعادة البيع. ثمن العقد يجب أن يكون الثمن الحقيقي.'
      )
    ],
    sections: [
      {
        id: 'enveloppe',
        heading: L(
          'Ce que recouvre vraiment le « 6,6 % »',
          'What the “6.6%” actually covers',
          'ماذا يغطي فعلاً رقم «6,6٪»'
        ),
        paragraphs: [
          L(
            'Au Maroc, l’expression « frais de notaire » mélange des impôts reversés à l’État, des droits de publicité foncière à l’ANCFCC, la rémunération du notaire et des débours. Lire uniquement le pourcentage global empêche de négocier ce qui peut l’être et de provisionner ce qui ne l’est pas.',
            'In Morocco, “notary fees” mix taxes paid to the State, land-registration duties at ANCFCC, the notary’s own fee and disbursements. Reading only the headline percentage makes it harder to negotiate what can be negotiated and to budget what cannot.',
            'في المغرب، عبارة «رسوم التوثيق» تخلط ضرائب تُحوَّل للدولة ورسوم الإشهار العقاري لدى الوكالة الوطنية للمحافظة العقارية وأتعاب الموثق والمصاريف. قراءة النسبة الإجمالية وحدها تمنع التفاوض على ما يمكن التفاوض عليه ورصد ما لا يمكن.'
          ),
          L(
            'Le simulateur Tivela retient, pour un logement classique, une lecture 2026 indicative : 4 % de droits d’enregistrement, 1,5 % + 100 MAD de conservation foncière (minimum 500 MAD), honoraires dégressifs + TVA 10 % sur ces honoraires, certificat de propriété et forfait de timbres. Les barèmes peuvent évoluer ; le décompte du notaire fait foi.',
            'The Tivela simulator uses an indicative 2026 reading for a standard dwelling: 4% registration duty, 1.5% + MAD 100 land registry (minimum MAD 500), sliding notary fees + 10% VAT on those fees, a property certificate and a stamp allowance. Schedules can change; the notary’s statement prevails.',
            'يعتمد محاكي تيڤيلا، لمسكن كلاسيكي، قراءة إرشادية لسنة 2026: 4٪ رسوم تسجيل، 1,5٪ + 100 درهم محافظة عقارية (حد أدنى 500 درهم)، أتعاب تنازلية + ضريبة 10٪ على هذه الأتعاب، شهادة ملكية ومخصص طوابع. قد تتغير الجداول؛ كشف الموثق هو المرجع.'
          )
        ]
      },
      {
        id: 'lignes',
        heading: L(
          'Chaque ligne, sur un exemple à 1 000 000 MAD',
          'Every line, on a MAD 1,000,000 example',
          'كل بند، على مثال بمليون درهم'
        ),
        paragraphs: [
          L(
            'L’exemple ci-dessous reprend le barème indicatif du simulateur Tivela. Il sert à comprendre l’ordre de grandeur, pas à remplacer le devis de l’étude notariale. Un terrain nu, un logement social ou un paiement en espèces peuvent modifier l’enveloppe.',
            'The example below follows the Tivela simulator’s indicative schedule. It shows the order of magnitude; it does not replace the notary’s quote. Bare land, social housing or a cash payment can change the envelope.',
            'المثال أدناه يتبع الجدول الإرشادي لمحاكي تيڤيلا. يبيّن حجم التكلفة ولا يعوّض عرض مكتب التوثيق. الأرض العارية أو السكن الاجتماعي أو الدفع نقداً قد تغيّر الغلاف.'
          )
        ],
        table: {
          caption: L(
            'Lecture indicative Tivela — logement à 1 000 000 MAD, hors crédit et hors agence',
            'Indicative Tivela reading — MAD 1,000,000 dwelling, excluding mortgage and agency',
            'قراءة تيڤيلا الإرشادية — مسكن بمليون درهم، دون قرض ودون وكالة'
          ),
          headers: [
            L('Poste', 'Item', 'البند'),
            L('Base', 'Basis', 'الأساس'),
            L('Montant indicatif', 'Indicative amount', 'المبلغ الإرشادي')
          ],
          rows: [
            [
              L('Droits d’enregistrement', 'Registration duty', 'رسوم التسجيل'),
              L('4 % du prix — logement', '4% of price — dwelling', '4٪ من الثمن — مسكن'),
              L('40 000 MAD', 'MAD 40,000', '40 000 درهم')
            ],
            [
              L('Conservation foncière', 'Land registry', 'المحافظة العقارية'),
              L('1,5 % + 100 MAD, minimum 500 MAD', '1.5% + MAD 100, minimum MAD 500', '1,5٪ + 100 درهم، حد أدنى 500 درهم'),
              L('15 100 MAD', 'MAD 15,100', '15 100 درهم')
            ],
            [
              L('Honoraires notaire HT', 'Notary fees excl. VAT', 'أتعاب الموثق دون ضريبة'),
              L('Barème dégressif par tranches', 'Sliding scale by brackets', 'جدول تنازلي حسب الشرائح'),
              L('9 000 MAD', 'MAD 9,000', '9 000 درهم')
            ],
            [
              L('TVA sur honoraires', 'VAT on fees', 'الضريبة على الأتعاب'),
              L('10 % des honoraires HT (lecture simulateur)', '10% of fees excl. VAT (simulator reading)', '10٪ من الأتعاب (قراءة المحاكي)'),
              L('900 MAD', 'MAD 900', '900 درهم')
            ],
            [
              L('Certificat de propriété', 'Property certificate', 'شهادة الملكية'),
              L('Forfait indicatif', 'Indicative allowance', 'مخصص إرشادي'),
              L('200 MAD', 'MAD 200', '200 درهم')
            ],
            [
              L('Timbres et débours', 'Stamps and disbursements', 'الطوابع والمصاريف'),
              L('Forfait indicatif', 'Indicative allowance', 'مخصص إرشادي'),
              L('1 500 MAD', 'MAD 1,500', '1 500 درهم')
            ],
            [
              L('Total frais', 'Total fees', 'مجموع الرسوم'),
              L('Environ 6,6 % du prix', 'About 6.6% of the price', 'نحو 6,6٪ من الثمن'),
              L('66 800 MAD', 'MAD 66,800', '66 800 درهم')
            ]
          ]
        }
      },
      {
        id: 'sous-declaration',
        heading: L(
          'Pourquoi la sous-déclaration coûte plus cher que les droits',
          'Why under-declaration costs more than the duty',
          'لماذا يكلّف التصريح الناقص أكثر من الرسوم'
        ),
        paragraphs: [
          L(
            'Certains dossiers proposent encore de déclarer un prix inférieur au prix réellement payé. L’économie apparente porte sur 4 % + 1,5 %. Le risque, lui, porte sur toute la transaction : redressement, intérêts, difficulté à justifier l’origine des fonds, et plus-value calculée plus tard sur un prix d’acquisition trop bas.',
            'Some files still propose declaring a price below the amount actually paid. The apparent saving is on 4% + 1.5%. The risk sits on the whole transaction: reassessment, interest, difficulty proving the source of funds, and a later capital gain computed on an acquisition price that is too low.',
            'بعض الملفات ما زالت تقترح التصريح بثمن أدنى من المبلغ المدفوع فعلاً. التوفير الظاهر يقع على 4٪ + 1,5٪. أما الخطر فيقع على الصفقة كلها: تصحيح ضريبي وفوائد وصعوبة إثبات مصدر الأموال وفائض قيمة يُحسب لاحقاً على ثمن اقتناء منخفض جداً.'
          ),
          L(
            'À la revente, l’administration peut retenir la valeur vénale. Un prix d’achat sous-déclaré gonfle mécaniquement la plus-value imposable. La banque, de son côté, finance le prix de l’acte : un écart avec le prix réel complique le crédit et la garantie de retransfert pour un MRE ou un acquéreur étranger.',
            'On resale, the administration may use market value. An under-declared purchase price mechanically inflates the taxable gain. The bank, meanwhile, finances the deed price: a gap with the real price complicates the loan and, for an MRE or foreign buyer, the capital-repatriation file.',
            'عند إعادة البيع قد تعتمد الإدارة القيمة السوقية. ثمن شراء مصرَّح به ناقصاً يضخّم آلياً فائض القيمة الخاضع للضريبة. أما البنك فيموّل ثمن العقد: أي فارق مع الثمن الحقيقي يعقّد القرض، وبالنسبة لمغاربة العالم أو المشتري الأجنبي، ملف ضمان التحويل.'
          )
        ],
        bullets: [
          L(
            'Exigez que le compromis, l’acte et les virements portent le même prix.',
            'Require the preliminary contract, the deed and the transfers to show the same price.',
            'اشترط أن يحمل الوعد والعقد والتحويلات الثمن نفسه.'
          ),
          L(
            'Refusez tout « complément hors acte ». C’est le signal le plus clair d’un dossier fragile.',
            'Refuse any “balance outside the deed”. It is the clearest signal of a fragile file.',
            'ارفض أي «تكملة خارج العقد». إنها أوضح إشارة إلى ملف هش.'
          ),
          L(
            'Conservez avis de crédit, attestation bancaire et acte pour l’Office des Changes si les fonds viennent de l’étranger.',
            'Keep credit advices, the bank certificate and the deed for the Foreign Exchange Office if funds come from abroad.',
            'احتفظ بإشعارات القيد والشهادة البنكية والعقد لمكتب الصرف إذا جاءت الأموال من الخارج.'
          )
        ]
      },
      {
        id: 'avant-acompte',
        heading: L(
          'Ce qu’il faut verrouiller avant l’acompte',
          'What to lock before the deposit',
          'ما يجب تثبيته قبل العربون'
        ),
        paragraphs: [
          L(
            'Le pourcentage n’est utile que si le titre, le vendeur et le mandat sont déjà clairs. Un acompte versé trop tôt transforme un problème de frais en problème de restitution. Lisez le décompte, puis seulement ensuite le calendrier de paiement.',
            'The percentage only helps if title, seller and mandate are already clear. A deposit paid too early turns a fee question into a refund problem. Read the statement first, then the payment calendar.',
            'النسبة لا تفيد إلا إذا كان الرسم العقاري والبائع والوكالة واضحين مسبقاً. عربون يُدفع مبكراً يحوّل سؤال الرسوم إلى مشكلة استرداد. اقرأ الكشف أولاً ثم جدول الدفع.'
          ),
          L(
            'Le simulateur Tivela permet de poser l’enveloppe avant la visite décisive. Il ne remplace ni le notaire ni l’administration. Il évite seulement d’arriver à la signature en découvrant 60 000 à 80 000 MAD non provisionnés.',
            'The Tivela simulator sets the envelope before the decisive viewing. It replaces neither the notary nor the administration. It simply avoids reaching signature with MAD 60,000 to 80,000 unbudgeted.',
            'يتيح محاكي تيڤيلا وضع الغلاف قبل الزيارة الحاسمة. وهو لا يعوّض الموثق ولا الإدارة. إنه فقط يمنع الوصول إلى التوقيع مع اكتشاف 60 إلى 80 ألف درهم غير مرصودة.'
          )
        ]
      }
    ],
    faq: [
      {
        q: L(
          'Les frais de notaire au Maroc sont-ils vraiment de 6,6 % ?',
          'Are Morocco notary fees really 6.6%?',
          'هل رسوم التوثيق في المغرب فعلاً 6,6٪؟'
        ),
        a: L(
          'C’est un ordre de grandeur Tivela vers 1 million de dirhams pour un logement, pas un tarif unique. Les droits de 4 % et 1,5 % sont le socle ; honoraires, TVA, certificat et débours font varier le total, souvent entre 6 % et 7 %.',
          'It is a Tivela order of magnitude around MAD 1 million for a dwelling, not a single tariff. The 4% and 1.5% duties are the base; fees, VAT, certificate and disbursements move the total, often between 6% and 7%.',
          'هذا حجم إرشادي لدى تيڤيلا عند نحو مليون درهم لمسكن، وليس تعريفة واحدة. رسوم 4٪ و1,5٪ هي الأساس؛ الأتعاب والضريبة والشهادة والمصاريف تحرّك المجموع، غالباً بين 6٪ و7٪.'
        )
      },
      {
        q: L(
          'Peut-on réduire les frais en déclarant un prix plus bas ?',
          'Can fees be cut by declaring a lower price?',
          'هل يمكن تخفيض الرسوم بالتصريح بثمن أدنى؟'
        ),
        a: L(
          'Non. La sous-déclaration expose à un redressement, fragilise le crédit et augmente la plus-value imposable à la revente. Le prix de l’acte doit correspondre au prix réellement payé.',
          'No. Under-declaration exposes the buyer to reassessment, weakens the mortgage file and increases the taxable gain on resale. The deed price must match the price actually paid.',
          'لا. التصريح الناقص يعرّض لتصحيح ضريبي ويُضعف ملف القرض ويرفع فائض القيمة الخاضع للضريبة عند إعادة البيع. ثمن العقد يجب أن يطابق الثمن المدفوع فعلاً.'
        )
      },
      {
        q: L(
          'Où calculer l’enveloppe avant de s’engager ?',
          'Where can the envelope be calculated before committing?',
          'أين يُحسب الغلاف قبل الالتزام؟'
        ),
        a: L(
          'Le simulateur Tivela détaille droits, conservation, honoraires, TVA, certificat et débours, puis le coût total d’acquisition. Le notaire reste seul compétent pour le décompte définitif.',
          'The Tivela simulator itemises duty, registry, fees, VAT, certificate and disbursements, then the total acquisition cost. The notary remains solely competent for the final statement.',
          'يفصّل محاكي تيڤيلا الرسوم والمحافظة والأتعاب والضريبة والشهادة والمصاريف ثم كلفة الاقتناء الإجمالية. يبقى الموثق وحده مختصاً بالكشف النهائي.'
        )
      }
    ],
    conversions: [
      {
        href: '/simulateur',
        kicker: L('Outil', 'Tool', 'أداة'),
        title: L('Chiffrer l’enveloppe avant la visite', 'Price the envelope before the viewing', 'احسب الغلاف قبل الزيارة'),
        body: L(
          'Le simulateur décompose chaque ligne Maroc 2026 et le coût total d’acquisition, en MAD ou en EUR.',
          'The simulator itemises each Morocco 2026 line and the total acquisition cost, in MAD or EUR.',
          'يفصّل المحاكي كل بند مغربي لسنة 2026 وكلفة الاقتناء الإجمالية، بالدرهم أو اليورو.'
        ),
        cta: L('Ouvrir le simulateur', 'Open the simulator', 'افتح المحاكي')
      },
      {
        href: '/marche',
        kicker: L('Marché', 'Market', 'السوق'),
        title: L('Comparer le ticket réel du quartier', 'Compare the district’s real ticket', 'قارن تذكرة الحي الحقيقية'),
        body: L(
          'Les médianes de zone aident à juger si le prix affiché — et donc les droits — est cohérent.',
          'Zone medians help judge whether the asking price — and therefore the duty — is coherent.',
          'وسيط المنطقة يساعد على الحكم إن كان الثمن المعروض — وبالتالي الرسوم — متسقاً.'
        ),
        cta: L('Lire les guides marché', 'Read the market guides', 'اقرأ أدلة السوق')
      }
    ],
    related: ['verifier-titre-foncier-ancfcc-maroc', 'investir-maroc-vs-emirats-rendement-net-2026']
  },
  {
    slug: 'verifier-titre-foncier-ancfcc-maroc',
    categories: ['morocco', 'tax-legal'],
    readingMinutes: 12,
    published: '2026-03-18',
    updated: '2026-12-18',
    image: '/media/editorial/morocco-riad.webp',
    imageAlt: L(
      'Riad marocain, architecture de cour intérieure avant vérification du titre',
      'Moroccan riad, courtyard architecture before title verification',
      'رياض مغربي، عمارة فناء داخلي قبل التحقق من الرسم العقاري'
    ),
    title: L(
      'Vérifier un titre foncier ANCFCC au Maroc avant tout acompte : la checklist institutionnelle',
      'Check an ANCFCC land title in Morocco before any deposit: the institutional checklist',
      'التحقق من رسم عقاري لدى المحافظة العقارية في المغرب قبل أي عربون: قائمة التحقق المؤسسية'
    ),
    dek: L(
      'Un titre foncier n’est pas une formalité de fin de dossier. C’est la pièce qui dit qui peut vendre, ce qui grève le bien, et si l’acompte a une chance d’être restitué.',
      'A land title is not an end-of-file formality. It is the document that says who can sell, what encumbers the property, and whether a deposit can realistically be recovered.',
      'الرسم العقاري ليس إجراء نهاية الملف. إنه الوثيقة التي تقول من يمكنه البيع، وما يثقل العقار، وما إذا كان للعربون حظ في الاسترداد.'
    ),
    metaTitle: L(
      'Vérifier un titre foncier ANCFCC au Maroc avant l’acompte | Tivela',
      'Check an ANCFCC land title in Morocco before the deposit | Tivela',
      'التحقق من رسم عقاري في المغرب قبل العربون | تيڤيلا'
    ),
    metaDescription: L(
      'Checklist ANCFCC : certificat de propriété récent, hypothèques, saisies, permis d’habiter, mandat exclusif. Ne versez pas d’acompte avant ces contrôles.',
      'ANCFCC checklist: recent property certificate, mortgages, seizures, occupancy permit, exclusive mandate. Do not pay a deposit before these checks.',
      'قائمة المحافظة العقارية: شهادة ملكية حديثة، رهون، حجوزات، رخصة السكن، وكالة حصرية. لا تدفع عربوناً قبل هذه الفحوص.'
    ),
    takeaways: [
      L(
        'Demandez un certificat de propriété récent, pas une photocopie ancienne du titre. C’est lui qui photographie hypothèques, saisies et inscriptions.',
        'Ask for a recent property certificate, not an old photocopy of the title. It is the snapshot of mortgages, seizures and registrations.',
        'اطلب شهادة ملكية حديثة، لا نسخة قديمة من الرسم. هي التي تصوّر الرهون والحجوزات والتقييدات.'
      ),
      L(
        'Le vendeur, le titulaire du titre et le signataire du mandat doivent être la même chaîne. Un écart de nom bloque l’acte.',
        'The seller, the title holder and the mandate signatory must be the same chain. A name mismatch blocks the deed.',
        'يجب أن يكون البائع وصاحب الرسم وموقّع الوكالة السلسلة نفسها. أي اختلاف في الاسم يوقف العقد.'
      ),
      L(
        'Permis d’habiter, conformité et origine du mandat se vérifient avant l’acompte, pas « chez le notaire plus tard ».',
        'Occupancy permit, compliance and the origin of the mandate are checked before the deposit, not “at the notary later”.',
        'رخصة السكن والمطابقة وأصل الوكالة تُتحقق قبل العربون، لا «عند الموثق لاحقاً».'
      )
    ],
    sections: [
      {
        id: 'certificat',
        heading: L(
          'Le certificat de propriété, pièce maîtresse',
          'The property certificate, the master document',
          'شهادة الملكية، الوثيقة الأساسية'
        ),
        paragraphs: [
          L(
            'L’ANCFCC tient le livre foncier. Le titre identifie l’immeuble ; le certificat de propriété, demandé récemment, indique l’état des inscriptions à la date de délivrance. Un titre « propre » il y a deux ans peut porter aujourd’hui une hypothèque, une saisie ou une prénotation.',
            'ANCFCC keeps the land register. The title identifies the property; a recently issued certificate shows registrations as of its date. A title that was “clean” two years ago may now carry a mortgage, a seizure or a priority notice.',
            'تمسك الوكالة الوطنية للمحافظة العقارية السجل العقاري. الرسم يعرّف العقار؛ والشهادة الصادرة حديثاً تبيّن التقييدات بتاريخ إصدارها. رسم كان «نظيفاً» قبل سنتين قد يحمل اليوم رهناً أو حجزاً أو تقييداً احتياطياً.'
          ),
          L(
            'Le certificat a un coût modeste — le simulateur Tivela retient 200 MAD à titre indicatif — sans commune mesure avec un acompte de plusieurs centaines de milliers de dirhams versé sur un bien grevé.',
            'The certificate has a modest cost — the Tivela simulator uses MAD 200 as an indicative figure — out of all proportion to a deposit of several hundred thousand dirhams paid on an encumbered asset.',
            'للشهادة كلفة متواضعة — يعتمد محاكي تيڤيلا 200 درهم كرقم إرشادي — لا تُقارن بعربون بمئات آلاف الدراهم يُدفع على عقار مثقل.'
          )
        ],
        bullets: [
          L('Numéro de titre et conservation foncière compétente.', 'Title number and competent land registry.', 'رقم الرسم والمحافظة المختصة.'),
          L('Identité du ou des titulaires, quotes-parts, régime matrimonial.', 'Identity of holder(s), shares, matrimonial regime.', 'هوية المالك أو المالكين والحصص والنظام المالي للزواج.'),
          L('Hypothèques, saisies, servitudes, mentions en marge.', 'Mortgages, seizures, easements, marginal notes.', 'الرهون والحجوزات والارتفاقات والإشارات الهامشية.'),
          L('Concordance surface, consistance et adresse avec le bien visité.', 'Match of area, composition and address with the visited property.', 'تطابق المساحة والقوام والعنوان مع العقار الذي تمت زيارته.')
        ]
      },
      {
        id: 'urbanisme',
        heading: L(
          'Permis d’habiter, conformité, occupation réelle',
          'Occupancy permit, compliance, actual occupation',
          'رخصة السكن والمطابقة والإشغال الفعلي'
        ),
        paragraphs: [
          L(
            'Un titre foncier ne dit pas que le logement est habitable au regard de l’urbanisme. Permis d’habiter, certificat de conformité, destination du lot et éventuelles extensions non autorisées se lisent à part. Un écart peut bloquer le crédit, l’assurance ou la revente.',
            'A land title does not say the dwelling is habitable under planning rules. Occupancy permit, compliance certificate, plot use and any unauthorised extensions are read separately. A mismatch can block the loan, insurance or resale.',
            'الرسم العقاري لا يقول إن المسكن صالح للسكن وفق التعمير. رخصة السكن وشهادة المطابقة ووجهة القطعة وأي توسعات غير مرخّصة تُقرأ على حدة. أي فارق قد يوقف القرض أو التأمين أو إعادة البيع.'
          ),
          L(
            'Vérifiez aussi qui occupe les lieux. Un bail en cours, une indivision familiale ou un occupant sans titre changent le calendrier de libération. Ces faits n’apparaissent pas toujours sur la première page du titre.',
            'Also check who occupies the property. A running lease, family co-ownership or an occupant without title change the vacancy calendar. These facts do not always appear on the first page of the title.',
            'تحقق أيضاً ممن يشغل المكان. عقد كراء جارٍ أو شيوع عائلي أو شاغل بلا سند يغيّر جدول الإفراغ. هذه الوقائع لا تظهر دائماً في الصفحة الأولى من الرسم.'
          )
        ]
      },
      {
        id: 'mandat',
        heading: L(
          'Mandat exclusif : qui a le droit de présenter le bien',
          'Exclusive mandate: who may present the property',
          'الوكالة الحصرية: من يحق له عرض العقار'
        ),
        paragraphs: [
          L(
            'Au Maroc, plusieurs intermédiaires peuvent montrer le même bien. Le mandat exclusif, daté, signé par le titulaire, précise la durée, le prix et la commission. Sans cette pièce, l’acquéreur risque de payer un acompte à une personne qui n’a pas qualité pour recevoir.',
            'In Morocco, several intermediaries may show the same property. An exclusive mandate, dated and signed by the title holder, states duration, price and commission. Without it, the buyer may pay a deposit to someone with no authority to receive it.',
            'في المغرب قد يعرض وسطاء عدة العقار نفسه. الوكالة الحصرية المؤرخة والموقّعة من صاحب الرسم تحدد المدة والثمن والعمولة. بدونها قد يدفع المشتري عربوناً لشخص لا صفة له في قبضه.'
          ),
          L(
            'Tivela oriente les dossiers sensibles vers un canal discret lorsque l’adresse ne doit pas circuler, et vers l’espace propriétaires lorsque le vendeur veut cadrer mandat, prix et pièces avant publication.',
            'Tivela routes sensitive files to a discreet channel when the address should not circulate, and to the owner space when the seller wants to frame mandate, price and documents before publication.',
            'توجّه تيڤيلا الملفات الحساسة إلى قناة سرية عندما يجب ألا ينتشر العنوان، وإلى فضاء الملّاك عندما يريد البائع ضبط الوكالة والثمن والوثائق قبل النشر.'
          )
        ]
      },
      {
        id: 'checklist',
        heading: L(
          'Checklist avant tout acompte',
          'Checklist before any deposit',
          'قائمة التحقق قبل أي عربون'
        ),
        paragraphs: [
          L(
            'Cette liste ne remplace pas le notaire. Elle évite de découvrir, après le virement, que le dossier n’était pas en état d’être signé.',
            'This list does not replace the notary. It avoids discovering, after the transfer, that the file was not ready to sign.',
            'هذه القائمة لا تعوّض الموثق. إنها تمنع اكتشاف، بعد التحويل، أن الملف لم يكن جاهزاً للتوقيع.'
          )
        ],
        table: {
          caption: L(
            'Contrôles institutionnels avant acompte — Maroc',
            'Institutional checks before deposit — Morocco',
            'فحوص مؤسسية قبل العربون — المغرب'
          ),
          headers: [
            L('Contrôle', 'Check', 'الفحص'),
            L('Pièce', 'Document', 'الوثيقة'),
            L('Pourquoi', 'Why', 'لماذا')
          ],
          rows: [
            [
              L('Titre et certificat', 'Title and certificate', 'الرسم والشهادة'),
              L('Certificat de propriété récent', 'Recent property certificate', 'شهادة ملكية حديثة'),
              L('État réel des inscriptions', 'Actual registration status', 'الوضع الحقيقي للتقييدات')
            ],
            [
              L('Charges', 'Encumbrances', 'التحملات'),
              L('Hypothèques, saisies, servitudes', 'Mortgages, seizures, easements', 'رهون وحجوزات وارتفاقات'),
              L('Le bien doit pouvoir être transféré libre', 'The asset must be transferable free of claims', 'يجب أن يكون العقار قابلاً للنقل خالياً')
            ],
            [
              L('Urbanisme', 'Planning', 'التعمير'),
              L('Permis d’habiter, conformité', 'Occupancy permit, compliance', 'رخصة السكن والمطابقة'),
              L('Crédit, assurance, revente', 'Loan, insurance, resale', 'القرض والتأمين وإعادة البيع')
            ],
            [
              L('Pouvoir de vendre', 'Authority to sell', 'سلطة البيع'),
              L('Mandat, procuration, indivision', 'Mandate, power of attorney, co-ownership', 'وكالة وتوكيل وشيوع'),
              L('Le signataire doit avoir qualité', 'The signatory must have authority', 'يجب أن تكون للموقّع صفة')
            ],
            [
              L('Prix et flux', 'Price and funds', 'الثمن والتدفقات'),
              L('Compromis, RIB de l’étude, origine des fonds', 'Preliminary contract, notary account, source of funds', 'الوعد وحساب المكتب ومصدر الأموال'),
              L('Traçabilité Office des Changes si besoin', 'Foreign Exchange Office trail if needed', 'أثر مكتب الصرف عند الحاجة')
            ]
          ]
        }
      }
    ],
    faq: [
      {
        q: L(
          'Un titre foncier suffit-il pour verser l’acompte ?',
          'Is a land title enough to pay the deposit?',
          'هل يكفي الرسم العقاري لدفع العربون؟'
        ),
        a: L(
          'Non. Il faut un certificat de propriété récent, la lecture des charges, le permis d’habiter et la preuve que le vendeur ou son mandataire a qualité. Le titre seul est une photographie incomplète.',
          'No. You need a recent property certificate, a reading of encumbrances, the occupancy permit and proof that the seller or agent has authority. The title alone is an incomplete snapshot.',
          'لا. يلزم شهادة ملكية حديثة وقراءة التحملات ورخصة السكن وإثبات صفة البائع أو وكيله. الرسم وحده صورة ناقصة.'
        )
      },
      {
        q: L(
          'Que faire si le bien n’est pas encore immatriculé ?',
          'What if the property is not yet registered?',
          'ماذا لو لم يكن العقار محفّظاً بعد؟'
        ),
        a: L(
          'Un bien en réquisition ou sous le régime de la moulkia n’offre pas la même sécurité qu’un titre foncier. Le calendrier, le risque et le financement changent. Faites qualifier le régime par le notaire avant tout versement.',
          'A property still in requisition or under a moulkia regime does not offer the same security as a land title. Timing, risk and financing change. Have the notary qualify the regime before any payment.',
          'عقار في طور التحفيظ أو خاضع لنظام الملكية لا يوفّر الأمان نفسه الذي يوفره الرسم العقاري. الجدول والمخاطر والتمويل تتغير. اطلب من الموثق تكييف النظام قبل أي دفع.'
        )
      },
      {
        q: L(
          'Où poursuivre si l’adresse doit rester discrète ?',
          'Where to continue if the address must stay discreet?',
          'أين المتابعة إذا وجب أن يبقى العنوان سرياً؟'
        ),
        a: L(
          'Les dossiers sensibles restent hors vitrine publique, via la data room off-market Tivela sous NDA. Les propriétaires peuvent aussi cadrer mandat et pièces depuis l’espace dédié, avant toute diffusion.',
          'Sensitive files stay off the public shop window, through the Tivela off-market NDA data room. Owners can also frame the mandate and documents from the dedicated space, before any circulation.',
          'تبقى الملفات الحساسة بعيداً عن الواجهة العامة، عبر غرفة بيانات تيڤيلا خارج السوق بموجب اتفاقية سرية. ويمكن للملّاك أيضاً ضبط الوكالة والوثائق من الفضاء المخصص، قبل أي نشر.'
        )
      }
    ],
    conversions: [
      {
        href: '/off-market',
        kicker: L('Off-Market NDA', 'Off-Market NDA', 'خارج السوق · اتفاقية سرية'),
        title: L('Poursuivre hors vitrine publique', 'Continue off the public shop window', 'تابع خارج الواجهة العامة'),
        body: L(
          'Certaines adresses ne se vérifient pas en vitrine. La data room off-market Tivela cadre titre, mandat et visite privée sous NDA.',
          'Some addresses are not verified in a shop window. The Tivela off-market data room frames title, mandate and private viewing under NDA.',
          'بعض العناوين لا تُتحقق في الواجهة. غرفة بيانات تيڤيلا خارج السوق تضبط الرسم والوكالة والزيارة الخاصة بموجب اتفاقية سرية.'
        ),
        cta: L('Entrer dans la data room', 'Enter the data room', 'ادخل غرفة البيانات')
      },
      {
        href: '/pour-proprietaires',
        kicker: L('Vendeur', 'Seller', 'البائع'),
        title: L('Préparer le dossier propriétaire', 'Prepare the owner file', 'جهّز ملف المالك'),
        body: L(
          'Mandat, prix, pièces ANCFCC et calendrier : le parcours propriétaire évite les allers-retours avant publication.',
          'Mandate, price, ANCFCC documents and calendar: the owner path avoids back-and-forth before publication.',
          'الوكالة والثمن ووثائق المحافظة والجدول: مسار المالك يمنع الذهاب والإياب قبل النشر.'
        ),
        cta: L('Espace propriétaires', 'Owner space', 'فضاء الملّاك')
      }
    ],
    related: ['frais-notaire-maroc-eviter-pieges', 'investir-maroc-vs-emirats-rendement-net-2026']
  },
  {
    slug: 'service-charges-dld-dubai-frais-caches',
    categories: ['uae', 'tax-legal'],
    readingMinutes: 11,
    published: '2026-04-02',
    updated: '2026-12-18',
    image: '/media/editorial/dubai-marina.jpg',
    imageAlt: L(
      'Marina de Dubaï, tours résidentielles où les charges de service varient fortement',
      'Dubai Marina, residential towers where service charges vary sharply',
      'مرسى دبي، أبراج سكنية تختلف فيها رسوم الخدمة بقوة'
    ),
    title: L(
      'Frais DLD (4 %) & Service Charges à Dubaï : comment éviter les charges cachées avant d’acheter',
      'DLD fees (4%) and Dubai service charges: how to avoid hidden costs before buying',
      'رسوم دائرة الأراضي (4٪) ورسوم الخدمة في دبي: كيف تتجنب التكاليف الخفية قبل الشراء'
    ),
    dek: L(
      'À Dubaï, le 4 % DLD est visible. Les charges de service, elles, peuvent varier du simple au triple dans un même cluster. Le rendement net se joue souvent là.',
      'In Dubai, the 4% DLD fee is visible. Service charges can vary threefold inside the same cluster. Net yield is often decided there.',
      'في دبي، نسبة 4٪ لدائرة الأراضي ظاهرة. أما رسوم الخدمة فقد تتضاعف ثلاث مرات داخل المجمّع نفسه. العائد الصافي يُحسم غالباً هناك.'
    ),
    metaTitle: L(
      'Frais DLD 4 % et service charges Dubaï : charges cachées | Tivela',
      'DLD 4% fees and Dubai service charges: hidden costs | Tivela',
      'رسوم دائرة الأراضي 4٪ ورسوم الخدمة في دبي: التكاليف الخفية | تيڤيلا'
    ),
    metaDescription: L(
      'DLD 4 % + trustee, charges de service, index Mollak / RERA, rendement brut vs net. Lecture indicative Tivela avant d’acheter à Dubaï.',
      'DLD 4% + trustee, service charges, Mollak / RERA index, gross vs net yield. Indicative Tivela reading before buying in Dubai.',
      'دائرة الأراضي 4٪ + أمين التسجيل، رسوم الخدمة، مؤشر ملاك / ريرا، العائد الإجمالي مقابل الصافي. قراءة تيڤيلا الإرشادية قبل الشراء في دبي.'
    ),
    takeaways: [
      L(
        'Le coût d’entrée Dubaï commence par 4 % DLD plus les frais de trustee (environ 4 200 AED, 2 100 AED sous 500 000 AED dans la lecture Tivela).',
        'Dubai entry cost starts with 4% DLD plus trustee fees (about AED 4,200, AED 2,100 under AED 500,000 in the Tivela reading).',
        'تكلفة الدخول في دبي تبدأ بـ 4٪ لدائرة الأراضي إضافة إلى رسوم أمين التسجيل (نحو 4 200 درهم، و2 100 درهم دون 500 000 درهم في قراءة تيڤيلا).'
      ),
      L(
        'Deux tours voisines peuvent afficher des charges de service très différentes. L’index Mollak / RERA sert à vérifier, pas à décorer la brochure.',
        'Two neighbouring towers can show very different service charges. The Mollak / RERA index is for verification, not brochure decoration.',
        'برجان متجاوران قد يعرضان رسوم خدمة مختلفة جداً. مؤشر ملاك / ريرا للتحقق، لا لتزيين الكتيّب.'
      ),
      L(
        'Un rendement brut de 7 % peut devenir un rendement net beaucoup plus mince une fois charges, vacance et frais d’agence déduits.',
        'A 7% gross yield can become a much thinner net yield once charges, vacancy and agency fees are deducted.',
        'عائد إجمالي بنسبة 7٪ قد يصبح عائداً صافياً أرفع بكثير بعد خصم الرسوم والشغور وعمولة الوكالة.'
      )
    ],
    sections: [
      {
        id: 'dld',
        heading: L(
          'DLD 4 %, trustee, et ce qui n’est pas dans le 4 %',
          'DLD 4%, trustee, and what the 4% does not include',
          'دائرة الأراضي 4٪ وأمين التسجيل وما لا يدخل في الـ 4٪'
        ),
        paragraphs: [
          L(
            'Le Dubai Land Department perçoit 4 % du prix pour le transfert. S’y ajoutent les frais de trustee, les éventuels frais d’agence (souvent 2 % côté acquéreur), le NOC du promoteur en revente, et les coûts de financement. Comparer seulement le prix au mètre carré sous-estime le ticket réel.',
            'The Dubai Land Department charges 4% of the price on transfer. Trustee fees, possible agency fees (often 2% on the buyer side), the developer NOC on resale, and financing costs come on top. Comparing only the price per square metre understates the real ticket.',
            'تستوفي دائرة الأراضي والأملاك في دبي 4٪ من الثمن عند النقل. تُضاف رسوم أمين التسجيل وعمولة الوكالة المحتملة (غالباً 2٪ على المشتري) وشهادة عدم الممانعة من المطوّر عند إعادة البيع وتكاليف التمويل. مقارنة سعر المتر وحده تقلّل التذكرة الحقيقية.'
          ),
          L(
            'Abu Dhabi applique 2 % ADM dans la lecture Tivela ; Ras Al Khaimah et Charjah se lisent souvent autour de 2 % côté acheteur. Le 4 % dubaïote n’est donc pas le tarif de tous les Émirats.',
            'Abu Dhabi applies 2% ADM in the Tivela reading; Ras Al Khaimah and Sharjah are often read around 2% on the buyer side. Dubai’s 4% is therefore not the tariff for every emirate.',
            'تطبّق أبوظبي 2٪ في قراءة تيڤيلا؛ وغالباً تُقرأ رأس الخيمة والشارقة حول 2٪ على المشتري. إذن 4٪ دبي ليست تعريفة كل الإمارات.'
          )
        ],
        table: {
          caption: L(
            'Coûts d’entrée indicatifs — lecture Tivela 2026',
            'Indicative entry costs — Tivela 2026 reading',
            'تكاليف دخول إرشادية — قراءة تيڤيلا 2026'
          ),
          headers: [
            L('Poste', 'Item', 'البند'),
            L('Dubaï', 'Dubai', 'دبي'),
            L('Abu Dhabi', 'Abu Dhabi', 'أبوظبي')
          ],
          rows: [
            [
              L('Droit de transfert', 'Transfer fee', 'رسم النقل'),
              L('4 % DLD', '4% DLD', '4٪ دائرة الأراضي'),
              L('2 % ADM', '2% ADM', '2٪ بلدية أبوظبي')
            ],
            [
              L('Trustee / enregistrement', 'Trustee / registration', 'أمين التسجيل / التسجيل'),
              L('≈ 4 200 AED (2 100 sous 500 k)', '≈ AED 4,200 (2,100 under 500k)', '≈ 4 200 درهم (2 100 دون 500 ألف)'),
              L('Selon dossier ADM', 'Depends on ADM file', 'حسب ملف البلدية')
            ],
            [
              L('Agence acquéreur', 'Buyer agency', 'وكالة المشتري'),
              L('Souvent 2 %', 'Often 2%', 'غالباً 2٪'),
              L('Selon mandat', 'Depends on mandate', 'حسب الوكالة')
            ],
            [
              L('Charges annuelles', 'Annual charges', 'الرسوم السنوية'),
              L('Service charges / Mollak', 'Service charges / Mollak', 'رسوم الخدمة / ملاك'),
              L('Charges de copropriété', 'Community charges', 'رسوم المجمع')
            ]
          ]
        }
      },
      {
        id: 'charges',
        heading: L(
          'Pourquoi les charges peuvent varier du simple au triple',
          'Why charges can vary threefold',
          'لماذا قد تتضاعف الرسوم ثلاث مرات'
        ),
        paragraphs: [
          L(
            'Les service charges financent sécurité, climatisation des parties communes, piscines, plages privées, conciergerie et fonds de réserve. Un cluster « Marina » n’est pas un tarif unique : une tour branded avec beach club n’a pas le même budget qu’une résidence plus sobre à quelques rues.',
            'Service charges fund security, common-area cooling, pools, private beaches, concierge and reserve funds. A “Marina” cluster is not a single tariff: a branded tower with a beach club does not have the same budget as a quieter residence a few streets away.',
            'تموّل رسوم الخدمة الأمن وتبريد الأجزاء المشتركة والمسابح والشواطئ الخاصة والاستقبال وصندوق الاحتياط. مجمّع «المارينا» ليس تعريفة واحدة: برج بعلامة مع نادٍ شاطئي ليس له الميزانية نفسها لإقامة أهدأ على بعد شوارع.'
          ),
          L(
            'Mollak, le système de Dubaï pour les charges de copropriété, et les publications RERA permettent de vérifier le tarif au pied carré ou au mètre carré, les impayés et le fonds de réserve. Une brochure qui omet ce chiffre n’est pas un dossier d’investissement.',
            'Mollak, Dubai’s jointly-owned-property charge system, and RERA publications make it possible to check the rate per square foot or square metre, arrears and the reserve fund. A brochure that omits this figure is not an investment file.',
            'يتيح ملاك، نظام دبي لرسوم الملكية المشتركة، ومنشورات ريرا التحقق من التعريفة للقدم أو المتر المربع والمتأخرات وصندوق الاحتياط. كتيّب يغفل هذا الرقم ليس ملف استثمار.'
          )
        ],
        bullets: [
          L(
            'Demandez le dernier avis de charges et le budget voté, pas seulement une moyenne de quartier.',
            'Ask for the latest charge notice and the approved budget, not only a district average.',
            'اطلب آخر إشعار رسوم والميزانية المعتمدة، لا متوسط الحي فقط.'
          ),
          L(
            'Vérifiez si le vendeur est à jour : les impayés peuvent suivre le lot.',
            'Check whether the seller is up to date: arrears can follow the unit.',
            'تحقق إن كان البائع محدَّثاً: المتأخرات قد تتبع الوحدة.'
          ),
          L(
            'Lisez le règlement : location courte durée, animaux, travaux — chaque règle a un coût ou une contrainte de rendement.',
            'Read the rules: short lets, pets, works — each rule has a cost or a yield constraint.',
            'اقرأ النظام: الإيجار القصير والحيوانات والأشغال — لكل قاعدة كلفة أو قيد على العائد.'
          )
        ]
      },
      {
        id: 'rendement',
        heading: L(
          'Rendement brut, rendement net : l’écart qui change la décision',
          'Gross yield, net yield: the gap that changes the decision',
          'العائد الإجمالي والعائد الصافي: الفارق الذي يغيّر القرار'
        ),
        paragraphs: [
          L(
            'Le rendement brut divise le loyer annuel par le prix. Le rendement net retire charges, vacance, gestion, assurance et, le cas échéant, le coût du crédit. À JVC, la lecture Tivela place le brut autour de 7,2 % ; à Palm Jumeirah, autour de 5,1 %. Après charges, l’écart se resserre ou s’inverse selon la tour.',
            'Gross yield divides annual rent by price. Net yield subtracts charges, vacancy, management, insurance and, where relevant, financing cost. In JVC, the Tivela reading places gross yield around 7.2%; on Palm Jumeirah, around 5.1%. After charges, the gap narrows or reverses depending on the tower.',
            'العائد الإجمالي يقسم الإيجار السنوي على الثمن. العائد الصافي يخصم الرسوم والشغور والإدارة والتأمين، وعند الاقتضاء كلفة التمويل. في قرية جميرا الدائرية تضع قراءة تيڤيلا الإجمالي حول 7,2٪؛ وفي نخلة جميرا حول 5,1٪. بعد الرسوم يضيق الفارق أو ينعكس حسب البرج.'
          ),
          L(
            'Le simulateur Tivela permet de poser loyer, charges et cash-flow. Les guides marché servent à replacer ces chiffres dans la zone, plutôt que dans une annonce isolée.',
            'The Tivela simulator sets rent, charges and cash-flow. The market guides place those figures back in the zone, rather than in an isolated listing.',
            'يتيح محاكي تيڤيلا وضع الإيجار والرسوم والتدفق النقدي. وأدلة السوق تعيد هذه الأرقام إلى المنطقة، بدل إعلان معزول.'
          )
        ]
      }
    ],
    faq: [
      {
        q: L(
          'Les 4 % DLD incluent-ils les charges de service ?',
          'Does the 4% DLD fee include service charges?',
          'هل تشمل نسبة 4٪ لدائرة الأراضي رسوم الخدمة؟'
        ),
        a: L(
          'Non. Le 4 % est un droit de transfert payé à l’acquisition. Les service charges sont annuelles, votées par la copropriété, et se paient tant que vous détenez le lot.',
          'No. The 4% is a transfer fee paid on acquisition. Service charges are annual, approved by the community, and payable for as long as you hold the unit.',
          'لا. الـ 4٪ رسم نقل يُدفع عند الاقتناء. رسوم الخدمة سنوية تعتمدها الجمعية وتُدفع طالما تملك الوحدة.'
        )
      },
      {
        q: L(
          'Où vérifier les charges d’une tour à Dubaï ?',
          'Where can Dubai tower charges be checked?',
          'أين تُتحقق رسوم برج في دبي؟'
        ),
        a: L(
          'Via Mollak et les publications RERA, puis en demandant le dernier avis et le budget. Un chiffre « à partir de » dans une annonce n’est pas une vérification.',
          'Through Mollak and RERA publications, then by requesting the latest notice and budget. A “from” figure in a listing is not a verification.',
          'عبر ملاك ومنشورات ريرا، ثم بطلب آخر إشعار والميزانية. رقم «ابتداءً من» في إعلان ليس تحققاً.'
        )
      },
      {
        q: L(
          'Comment passer du brut au net avant d’acheter ?',
          'How do you move from gross to net before buying?',
          'كيف ننتقل من الإجمالي إلى الصافي قبل الشراء؟'
        ),
        a: L(
          'Retirez charges, vacance, gestion et frais d’entrée amortis. Le simulateur Tivela pose le cash-flow ; les guides marché replacent le bien dans sa zone.',
          'Subtract charges, vacancy, management and amortised entry costs. The Tivela simulator sets cash-flow; the market guides place the asset back in its zone.',
          'اخصم الرسوم والشغور والإدارة وتكاليف الدخول المطفأة. محاكي تيڤيلا يضع التدفق النقدي؛ وأدلة السوق تعيد العقار إلى منطقته.'
        )
      }
    ],
    conversions: [
      {
        href: '/marche',
        kicker: L('Marché', 'Market', 'السوق'),
        title: L('Lire le guide de zone', 'Read the zone guide', 'اقرأ دليل المنطقة'),
        body: L(
          'Charges, ticket et rendement n’ont de sens que replacés dans le cluster, pas dans une capture d’annonce.',
          'Charges, ticket and yield only make sense inside the cluster, not in a listing screenshot.',
          'الرسوم والتذكرة والعائد لا معنى لها إلا داخل المجمّع، لا في لقطة إعلان.'
        ),
        cta: L('Ouvrir les guides marché', 'Open the market guides', 'افتح أدلة السوق')
      },
      {
        href: '/simulateur',
        kicker: L('Cash-flow', 'Cash-flow', 'التدفق النقدي'),
        title: L('Simuler DLD, charges et net', 'Simulate DLD, charges and net', 'حاكِ رسوم الدائرة والخدمة والصافي'),
        body: L(
          'Le simulateur pose 4 % DLD, trustee, loyer, charges et rendement net, avec le seuil Golden Visa.',
          'The simulator sets 4% DLD, trustee, rent, charges and net yield, with the Golden Visa threshold.',
          'يضع المحاكي 4٪ لدائرة الأراضي وأمين التسجيل والإيجار والرسوم والعائد الصافي، مع عتبة الإقامة الذهبية.'
        ),
        cta: L('Ouvrir le simulateur', 'Open the simulator', 'افتح المحاكي')
      }
    ],
    related: ['anti-fausses-annonces-trakheesi-madhmoun-eau', 'golden-visa-eau-2m-aed-dubai-abu-dhabi-rak']
  },
  {
    slug: 'anti-fausses-annonces-trakheesi-madhmoun-eau',
    categories: ['uae', 'tax-legal'],
    readingMinutes: 10,
    published: '2026-04-16',
    updated: '2026-12-18',
    image: '/media/editorial/dubai-skyline.jpg',
    imageAlt: L(
      'Skyline de Dubaï, lecture d’annonces et de permis avant visite',
      'Dubai skyline, reading listings and permits before a viewing',
      'أفق دبي، قراءة الإعلانات والتصاريح قبل الزيارة'
    ),
    title: L(
      'Fausses annonces aux Émirats : vérifier un permis Trakheesi (Dubaï) ou Madhmoun (Abu Dhabi) en 30 secondes',
      'Fake UAE listings: verify a Trakheesi (Dubai) or Madhmoun (Abu Dhabi) permit in 30 seconds',
      'إعلانات مزيفة في الإمارات: التحقق من تصريح تراخيصي (دبي) أو مضمون (أبوظبي) في 30 ثانية'
    ),
    dek: L(
      'Une photo de tour et un prix trop bas ne font pas une offre. Aux Émirats, le permis d’annonce se vérifie avant le premier message, pas après le virement.',
      'A tower photo and a price that is too low do not make an offer. In the UAE, the advertising permit is checked before the first message, not after the transfer.',
      'صورة برج وثمن منخفض جداً لا يصنعان عرضاً. في الإمارات يُتحقق من تصريح الإعلان قبل أول رسالة، لا بعد التحويل.'
    ),
    metaTitle: L(
      'Vérifier Trakheesi Dubaï ou Madhmoun Abu Dhabi en 30 secondes | Tivela',
      'Verify Dubai Trakheesi or Abu Dhabi Madhmoun in 30 seconds | Tivela',
      'التحقق من تراخيصي دبي أو مضمون أبوظبي في 30 ثانية | تيڤيلا'
    ),
    metaDescription: L(
      'Repérer les annonces leurres aux Émirats, scanner le QR Madmoun à Dubaï, vérifier Madhmoun à Abu Dhabi, comparer le prix demandé aux transactions.',
      'Spot UAE bait listings, scan the Dubai Madmoun QR, verify Abu Dhabi Madhmoun, compare asking prices with transactions.',
      'رصد إعلانات الطعم في الإمارات، مسح رمز مدمون في دبي، التحقق من مضمون في أبوظبي، مقارنة السعر المطلوب بالمعاملات.'
    ),
    takeaways: [
      L(
        'Dubaï : permis Trakheesi DLD + QR Madmoun. Abu Dhabi : permis Madhmoun ADREC. Les deux systèmes ne se substituent pas.',
        'Dubai: DLD Trakheesi permit + Madmoun QR. Abu Dhabi: ADREC Madhmoun permit. The two systems do not substitute for each other.',
        'دبي: تصريح تراخيصي من دائرة الأراضي + رمز مدمون. أبوظبي: تصريح مضمون من مركز أبوظبي العقاري. النظامان لا يغني أحدهما عن الآخر.'
      ),
      L(
        'Un permis valide prouve qu’une annonce a été autorisée. Il ne prouve pas que le prix est juste, ni que le bien est encore disponible.',
        'A valid permit proves an advert was authorised. It does not prove the price is fair, or that the unit is still available.',
        'التصريح الصالح يثبت أن الإعلان رُخّص. وهو لا يثبت أن الثمن عادل، ولا أن الوحدة ما زالت متاحة.'
      ),
      L(
        'Comparez le prix demandé aux médianes de transactions de la zone avant toute visite ou réservation.',
        'Compare the asking price with the zone’s transaction medians before any viewing or reservation.',
        'قارن السعر المطلوب بوسيط معاملات المنطقة قبل أي زيارة أو حجز.'
      )
    ],
    sections: [
      {
        id: 'leurres',
        heading: L(
          'Les signaux d’une annonce leurre',
          'Signals of a bait listing',
          'إشارات إعلان الطعم'
        ),
        paragraphs: [
          L(
            'Les fausses annonces aux Émirats suivent souvent le même script : prix nettement sous le marché, photos trop parfaites ou déjà vues ailleurs, urgence artificielle, demande d’acompte hors circuit réglementé, refus de montrer le permis. L’objectif est le contact, parfois le virement, rarement la visite réelle.',
            'Fake UAE listings often follow the same script: a price clearly below market, photos that are too perfect or already seen elsewhere, artificial urgency, a deposit request outside the regulated circuit, refusal to show the permit. The aim is contact, sometimes a transfer, rarely a real viewing.',
            'غالباً تتبع الإعلانات المزيفة في الإمارات السيناريو نفسه: ثمن أدنى بوضوح من السوق، صور مثالية أكثر من اللازم أو شوهدت في مكان آخر، استعجال مصطنع، طلب عربون خارج المسار المنظّم، رفض إظهار التصريح. الهدف هو التواصل، وأحياناً التحويل، ونادراً الزيارة الحقيقية.'
          )
        ],
        bullets: [
          L('Prix d’appel très inférieur à la médiane de zone.', 'Teaser price far below the zone median.', 'سعر جذب أدنى بكثير من وسيط المنطقة.'),
          L('Absence de numéro de permis ou QR illisible.', 'No permit number, or an unreadable QR.', 'غياب رقم التصريح أو رمز غير مقروء.'),
          L('Interlocuteur qui refuse l’agence licenciée ou le trustee.', 'A counterpart who refuses a licensed agency or the trustee.', 'طرف يرفض الوكالة المرخّصة أو أمين التسجيل.'),
          L('Bien « déjà visité par dix acheteurs » sans adresse précise.', 'A unit “already seen by ten buyers” with no precise address.', 'وحدة «زارها عشرة مشترين» بلا عنوان دقيق.')
        ]
      },
      {
        id: 'dubai',
        heading: L(
          'Dubaï : Trakheesi et le QR Madmoun',
          'Dubai: Trakheesi and the Madmoun QR',
          'دبي: تراخيصي ورمز مدمون'
        ),
        paragraphs: [
          L(
            'À Dubaï, une annonce immobilière doit porter un permis Trakheesi délivré via le Dubai Land Department. Le QR Madmoun — sans h — permet de scanner l’annonce et d’ouvrir la fiche officielle : société, bien, validité. Madmoun n’est pas un second permis ; c’est la couche de vérification grand public du permis Trakheesi.',
            'In Dubai, a property advert must carry a Trakheesi permit issued through the Dubai Land Department. The Madmoun QR — without an h — lets anyone scan the advert and open the official card: company, property, validity. Madmoun is not a second permit; it is the consumer verification layer of the Trakheesi permit.',
            'في دبي يجب أن يحمل الإعلان العقاري تصريح تراخيصي صادراً عبر دائرة الأراضي. رمز مدمون — بلا حاء — يتيح مسح الإعلان وفتح البطاقة الرسمية: الشركة والعقار والصلاحية. مدمون ليس تصريحاً ثانياً؛ إنه طبقة التحقق للجمهور لتصريح تراخيصي.'
          ),
          L(
            'Scannez le QR sur l’annonce elle-même. Vérifiez que la société, le projet et l’unité correspondent. Si le code mène hors du site DLD, ouvrez vous-même le portail officiel et saisissez le numéro de permis.',
            'Scan the QR on the advert itself. Check that the company, project and unit match. If the code leads off the DLD site, open the official portal yourself and enter the permit number.',
            'امسح الرمز على الإعلان نفسه. تحقق من تطابق الشركة والمشروع والوحدة. إذا قاد الرمز خارج موقع دائرة الأراضي، افتح البوابة الرسمية بنفسك وأدخل رقم التصريح.'
          )
        ]
      },
      {
        id: 'abudhabi',
        heading: L(
          'Abu Dhabi : Madhmoun, avec un h',
          'Abu Dhabi: Madhmoun, with an h',
          'أبوظبي: مضمون، بالحاء'
        ),
        paragraphs: [
          L(
            'Madhmoun est le permis d’annonce d’Abu Dhabi, opéré par ADREC. Il se vérifie sur le service Verify Document d’ADREC, en choisissant Madhmoun Permit et en saisissant le numéro. Un permis dubaïote n’a aucune valeur pour un bien à Abu Dhabi, et inversement.',
            'Madhmoun is Abu Dhabi’s advertising permit, operated by ADREC. It is verified on ADREC’s Verify Document service by choosing Madhmoun Permit and entering the number. A Dubai permit has no standing for an Abu Dhabi property, and vice versa.',
            'مضمون هو تصريح الإعلان في أبوظبي، ويديره مركز أبوظبي العقاري. يُتحقق منه عبر خدمة التحقق من الوثائق لدى المركز باختيار تصريح مضمون وإدخال الرقم. تصريح دبي لا قيمة له لعقار في أبوظبي، والعكس صحيح.'
          ),
          L(
            'Sur Al Reem ou Al Maryah, le bien peut relever d’ADGM : le permis se lit alors via AccessRP, en articulation avec Madhmoun. En cas de doute sur la juridiction, demandez l’identifiant du projet avant de traiter l’annonce comme vérifiée.',
            'On Al Reem or Al Maryah, the property may fall under ADGM: the permit is then read through AccessRP, in coordination with Madhmoun. If the jurisdiction is unclear, ask for the project identifier before treating the advert as verified.',
            'في الريم أو المارية قد يخضع العقار لسوق أبوظبي العالمي: يُقرأ التصريح حينها عبر AccessRP بالتنسيق مع مضمون. عند الشك في الاختصاص، اطلب معرّف المشروع قبل اعتبار الإعلان متحقَّقاً منه.'
          )
        ]
      },
      {
        id: 'prix',
        heading: L(
          'Permis vérifié, prix encore à juger',
          'Permit verified, price still to be judged',
          'التصريح متحقَّق منه، والثمن ما زال بحاجة إلى حكم'
        ),
        paragraphs: [
          L(
            'Une fois le permis lu, reste le prix. Les médianes Tivela — par exemple Dubai Hills, JVC, Saadiyat, Yas, Al Marjan — donnent un ordre de grandeur de transaction, pas un prix d’annonce. Un écart important vers le bas mérite une explication : étage, vue, état, urgence réelle, ou leurre.',
            'Once the permit is read, the price remains. Tivela medians — for example Dubai Hills, JVC, Saadiyat, Yas, Al Marjan — give a transaction order of magnitude, not a listing price. A large downward gap needs an explanation: floor, view, condition, genuine urgency, or bait.',
            'بعد قراءة التصريح يبقى الثمن. وسيط تيڤيلا — مثلاً دبي هيلز وقرية جميرا والسعديات وياس والمرجان — يعطي حجم معاملات، لا سعر إعلان. فارق كبير نحو الأسفل يحتاج تفسيراً: الطابق أو الإطلالة أو الحالة أو استعجال حقيقي أو طعم.'
          ),
          L(
            'La collection Tivela et l’annuaire des agences servent à recouper l’interlocuteur. Un conseiller vérifié, un mandat lisible et un permis concordant valent mieux qu’un fil de messagerie pressé.',
            'The Tivela collection and agency directory help cross-check the counterpart. A verified advisor, a readable mandate and a matching permit are worth more than a hurried messaging thread.',
            'مجموعة تيڤيلا ودليل الوكالات يساعدان على مطابقة الطرف. مستشار موثّق ووكالة مقروءة وتصريح متطابق أفضل من محادثة مستعجلة.'
          )
        ],
        table: {
          caption: L(
            'Où vérifier une annonce — lecture Tivela, Émirats',
            'Where to verify a listing — Tivela reading, UAE',
            'أين يُتحقق من الإعلان — قراءة تيڤيلا، الإمارات'
          ),
          headers: [
            L('Lieu du bien', 'Property location', 'موقع العقار'),
            L('Permis', 'Permit', 'التصريح'),
            L('Vérification', 'Verification', 'التحقق')
          ],
          rows: [
            [
              L('Dubaï', 'Dubai', 'دبي'),
              L('Trakheesi DLD + QR Madmoun', 'DLD Trakheesi + Madmoun QR', 'تراخيصي دائرة الأراضي + رمز مدمون'),
              L('Scanner le QR ou saisir le numéro sur le portail DLD', 'Scan the QR or enter the number on the DLD portal', 'امسح الرمز أو أدخل الرقم على بوابة دائرة الأراضي')
            ],
            [
              L('Abu Dhabi continental', 'Abu Dhabi mainland', 'أبوظبي البر الرئيسي'),
              L('Madhmoun ADREC', 'ADREC Madhmoun', 'مضمون مركز أبوظبي العقاري'),
              L('Verify Document ADREC, type Madhmoun Permit', 'ADREC Verify Document, Madhmoun Permit', 'تحقق وثائق المركز، نوع تصريح مضمون')
            ],
            [
              L('ADGM — Al Reem, Al Maryah', 'ADGM — Al Reem, Al Maryah', 'سوق أبوظبي العالمي — الريم والمارية'),
              L('Permis ADGM / AccessRP', 'ADGM permit / AccessRP', 'تصريح سوق أبوظبي العالمي / AccessRP'),
              L('Demander l’émetteur avant de traiter l’annonce comme vérifiée', 'Ask for the issuer before treating the advert as verified', 'اطلب الجهة المصدرة قبل اعتبار الإعلان متحقَّقاً منه')
            ]
          ]
        }
      }
    ],
    faq: [
      {
        q: L(
          'Madmoun et Madhmoun sont-ils la même chose ?',
          'Are Madmoun and Madhmoun the same thing?',
          'هل مدمون ومضمون الشيء نفسه؟'
        ),
        a: L(
          'Non. Madmoun, sans h, est le QR de vérification Dubaï lié à Trakheesi. Madhmoun, avec h, est le permis d’annonce d’Abu Dhabi délivré par ADREC.',
          'No. Madmoun, without an h, is Dubai’s verification QR linked to Trakheesi. Madhmoun, with an h, is Abu Dhabi’s advertising permit issued by ADREC.',
          'لا. مدمون بلا حاء هو رمز التحقق في دبي المرتبط بتراخيصي. مضمون بالحاء هو تصريح الإعلان في أبوظبي الصادر عن مركز أبوظبي العقاري.'
        )
      },
      {
        q: L(
          'Un permis valide garantit-il que le bien existe encore ?',
          'Does a valid permit guarantee the unit still exists?',
          'هل يضمن التصريح الصالح أن الوحدة ما زالت موجودة؟'
        ),
        a: L(
          'Non. Il atteste qu’une annonce a été autorisée. Disponibilité, prix, charges et identité du vendeur se vérifient ensuite, idéalement via une agence licenciée et le trustee.',
          'No. It attests that an advert was authorised. Availability, price, charges and seller identity are checked afterwards, ideally through a licensed agency and the trustee.',
          'لا. إنه يشهد أن إعلاناً رُخّص. التوفر والثمن والرسوم وهوية البائع تُتحقق بعد ذلك، ويُفضَّل عبر وكالة مرخّصة وأمين التسجيل.'
        )
      },
      {
        q: L(
          'Que faire si l’annonce n’a pas de permis ?',
          'What if the listing has no permit?',
          'ماذا لو لم يكن للإعلان تصريح؟'
        ),
        a: L(
          'Ne versez rien. Demandez le numéro, vérifiez-le sur le portail de l’émirat concerné, et recoupez le bien dans la collection ou auprès d’une agence vérifiée.',
          'Pay nothing. Ask for the number, verify it on the relevant emirate’s portal, and cross-check the property in the collection or with a verified agency.',
          'لا تدفع شيئاً. اطلب الرقم وتحقق منه على بوابة الإمارة المعنية، وطابق العقار في المجموعة أو لدى وكالة موثّقة.'
        )
      }
    ],
    conversions: [
      {
        href: '/collection',
        kicker: L('Catalogue', 'Catalogue', 'الكتالوج'),
        title: L('Recouper le bien dans la collection', 'Cross-check the property in the collection', 'طابق العقار في المجموعة'),
        body: L(
          'La collection Tivela sert de contrepoint aux annonces isolées : typologie, zone, ticket, lecture indicative.',
          'The Tivela collection is a counterpoint to isolated listings: typology, zone, ticket, indicative reading.',
          'مجموعة تيڤيلا نقطة مقابلة للإعلانات المعزولة: النمط والمنطقة والتذكرة والقراءة الإرشادية.'
        ),
        cta: L('Explorer la collection', 'Explore the collection', 'استكشف المجموعة')
      },
      {
        href: '/agences',
        kicker: L('Intermédiaires', 'Intermediaries', 'الوسطاء'),
        title: L('Passer par une agence vérifiée', 'Go through a verified agency', 'مرّ عبر وكالة موثّقة'),
        body: L(
          'L’annuaire Tivela recense agences et conseillers. Un permis d’annonce se lit mieux avec un interlocuteur identifiable.',
          'The Tivela directory lists agencies and advisors. An advertising permit reads better with an identifiable counterpart.',
          'يسرد دليل تيڤيلا الوكالات والمستشارين. تصريح الإعلان يُقرأ أفضل مع طرف يمكن تحديده.'
        ),
        cta: L('Voir les agences', 'See the agencies', 'شاهد الوكالات')
      }
    ],
    related: ['service-charges-dld-dubai-frais-caches', 'golden-visa-eau-2m-aed-dubai-abu-dhabi-rak']
  },
  {
    slug: 'golden-visa-eau-2m-aed-dubai-abu-dhabi-rak',
    categories: ['uae', 'investor'],
    readingMinutes: 12,
    published: '2026-05-06',
    updated: '2026-12-18',
    image: '/media/editorial/dubai-palm.webp',
    imageAlt: L(
      'Palm Jumeirah, lecture patrimoniale du seuil Golden Visa aux Émirats',
      'Palm Jumeirah, a wealth reading of the UAE Golden Visa threshold',
      'نخلة جميرا، قراءة ثروة لعتبة الإقامة الذهبية في الإمارات'
    ),
    title: L(
      'Golden Visa Émirats (10 ans) dès 2 M AED : comparer Dubaï, Abu Dhabi (Saadiyat/Yas) et Ras Al Khaimah (Al Marjan)',
      'UAE Golden Visa (10 years) from AED 2 million: compare Dubai, Abu Dhabi (Saadiyat/Yas) and Ras Al Khaimah (Al Marjan)',
      'الإقامة الذهبية في الإمارات (10 سنوات) من مليوني درهم: مقارنة دبي وأبوظبي (السعديات/ياس) ورأس الخيمة (المرجان)'
    ),
    dek: L(
      'Le seuil fédéral est 2 000 000 AED. Le choix de l’émirat change les frais d’entrée, la liquidité, le ticket et la façon dont un bien off-plan ou financé est lu.',
      'The federal threshold is AED 2,000,000. The choice of emirate changes entry fees, liquidity, ticket size and how an off-plan or financed property is read.',
      'العتبة الاتحادية مليونا درهم. اختيار الإمارة يغيّر رسوم الدخول والسيولة وحجم التذكرة وطريقة قراءة عقار على الخارطة أو ممول.'
    ),
    metaTitle: L(
      'Golden Visa EAU 2 M AED : Dubaï, Abu Dhabi, Ras Al Khaimah | Tivela',
      'UAE Golden Visa AED 2m: Dubai, Abu Dhabi, Ras Al Khaimah | Tivela',
      'الإقامة الذهبية الإمارات مليونا درهم: دبي وأبوظبي ورأس الخيمة | تيڤيلا'
    ),
    metaDescription: L(
      'Seuil Golden Visa 10 ans à 2 M AED, off-plan vs prêt, ADM 2 % vs DLD 4 %, fiscalité locative personnelle à 0 %. Comparatif Tivela Dubaï, Abu Dhabi, RAK.',
      '10-year Golden Visa threshold at AED 2m, off-plan vs ready, ADM 2% vs DLD 4%, 0% personal rental tax. Tivela comparison of Dubai, Abu Dhabi, RAK.',
      'عتبة الإقامة الذهبية 10 سنوات عند مليوني درهم، على الخارطة مقابل الجاهز، 2٪ أبوظبي مقابل 4٪ دبي، ضريبة إيجار شخصية 0٪. مقارنة تيڤيلا.'
    ),
    takeaways: [
      L(
        'Le Golden Visa immobilier de 10 ans s’ouvre en principe à partir de 2 000 000 AED de biens enregistrés au nom de l’investisseur, sous conditions de l’autorité compétente.',
        'The 10-year property Golden Visa in principle opens from AED 2,000,000 of assets registered in the investor’s name, subject to the competent authority’s conditions.',
        'الإقامة الذهبية العقارية لعشر سنوات تُفتح مبدئياً من مليوني درهم من أصول مسجّلة باسم المستثمر، وفق شروط السلطة المختصة.'
      ),
      L(
        'Dubaï : 4 % DLD. Abu Dhabi : 2 % ADM. Ras Al Khaimah se lit souvent autour de 2 % côté acheteur. Le visa, lui, reste fédéral.',
        'Dubai: 4% DLD. Abu Dhabi: 2% ADM. Ras Al Khaimah is often read around 2% on the buyer side. The visa itself remains federal.',
        'دبي: 4٪ دائرة الأراضي. أبوظبي: 2٪. رأس الخيمة غالباً حول 2٪ على المشتري. أما التأشيرة فتبقى اتحادية.'
      ),
      L(
        'Off-plan et crédit sont possibles sous conditions, qui diffèrent selon l’émirat. Un paiement partiel n’est pas automatiquement un dossier visa.',
        'Off-plan and financing are possible under conditions that differ by emirate. A partial payment is not automatically a visa file.',
        'الشراء على الخارطة والتمويل ممكنان بشروط تختلف حسب الإمارة. الدفع الجزئي ليس تلقائياً ملف تأشيرة.'
      )
    ],
    sections: [
      {
        id: 'seuil',
        heading: L(
          'Le seuil de 2 millions, et ce qu’il ne dit pas',
          'The 2 million threshold, and what it does not say',
          'عتبة المليونين، وما لا تقوله'
        ),
        paragraphs: [
          L(
            'Les autorités fédérales retiennent un investissement immobilier d’au moins 2 000 000 AED, un ou plusieurs biens, enregistrés au nom du demandeur. Le simulateur Tivela affiche l’éligibilité dès que la valeur atteint ce seuil. L’éligibilité affichée n’est pas une décision de visa : GDRFA, ICP ou l’autorité d’Abu Dhabi restent compétentes.',
            'Federal authorities retain a property investment of at least AED 2,000,000, one or more assets, registered in the applicant’s name. The Tivela simulator shows eligibility once value reaches that threshold. Displayed eligibility is not a visa decision: GDRFA, ICP or the Abu Dhabi authority remain competent.',
            'تعتمد السلطات الاتحادية استثماراً عقارياً لا يقل عن مليوني درهم، عقاراً واحداً أو أكثر، مسجّلاً باسم مقدّم الطلب. يعرض محاكي تيڤيلا الأهلية عندما تبلغ القيمة هذه العتبة. الأهلية المعروضة ليست قرار تأشيرة: تبقى الإدارة العامة للإقامة أو الهيئة الاتحادية أو سلطة أبوظبي مختصة.'
          ),
          L(
            'Plusieurs unités peuvent s’additionner si chacune est enregistrée au nom de l’investisseur. Un bien au nom d’une société, d’un conjoint non demandeur ou d’un tiers ne se lit pas de la même façon.',
            'Several units can be added together if each is registered in the investor’s name. A property held by a company, a non-applicant spouse or a third party is not read the same way.',
            'يمكن جمع وحدات عدة إذا سُجّلت كل منها باسم المستثمر. عقار باسم شركة أو زوج غير مقدّم للطلب أو طرف ثالث لا يُقرأ بالطريقة نفسها.'
          )
        ]
      },
      {
        id: 'offplan',
        heading: L(
          'Off-plan, prêt, bien prêt : trois lectures différentes',
          'Off-plan, mortgage, ready: three different readings',
          'على الخارطة والرهن والجاهز: ثلاث قراءات مختلفة'
        ),
        paragraphs: [
          L(
            'Un bien prêt, titre émis, est le dossier le plus lisible. L’off-plan peut compter s’il est acheté auprès d’un promoteur autorisé ; à Abu Dhabi, les textes publics demandent en outre la preuve que 2 000 000 AED ont déjà été versés au promoteur. Un échéancier à 20 % ne suffit donc pas partout.',
            'A ready property with title issued is the most readable file. Off-plan can count if bought from an authorised developer; in Abu Dhabi, public rules also ask for proof that AED 2,000,000 has already been paid to the developer. A 20% payment plan is therefore not enough everywhere.',
            'العقار الجاهز الصادر رسمه هو الملف الأوضح. الشراء على الخارطة قد يُحتسب إذا تم لدى مطوّر مرخّص؛ وفي أبوظبي تطلب النصوص العامة أيضاً إثبات دفع مليوني درهم للمطوّر. إذن خطة دفع بنسبة 20٪ لا تكفي في كل مكان.'
          ),
          L(
            'Le financement par une banque locale agréée est admis au niveau fédéral. Dubaï demande en pratique une lettre de non-objection indiquant le montant payé et le solde. Abu Dhabi insiste sur le capital propre : sur un bien à 5 millions, l’encours ne doit pas ramener les fonds propres sous 2 millions. Faites confirmer la lecture par l’autorité avant de réserver.',
            'Financing by an approved local bank is accepted at federal level. Dubai in practice asks for a no-objection letter stating the amount paid and the balance. Abu Dhabi stresses own capital: on a 5 million asset, outstanding principal must not bring equity below 2 million. Have the authority confirm the reading before reserving.',
            'التمويل من بنك محلي معتمد مقبول اتحادياً. تطلب دبي عملياً رسالة عدم ممانعة تبيّن المبلغ المدفوع والرصيد. وتؤكد أبوظبي رأس المال الخاص: على عقار بخمسة ملايين يجب ألا يهبط الرصيد القائم بالأموال الخاصة دون مليونين. اطلب تأكيد القراءة من السلطة قبل الحجز.'
          )
        ]
      },
      {
        id: 'comparer',
        heading: L(
          'Dubaï, Abu Dhabi, Ras Al Khaimah : le même visa, trois tickets',
          'Dubai, Abu Dhabi, Ras Al Khaimah: the same visa, three tickets',
          'دبي وأبوظبي ورأس الخيمة: التأشيرة نفسها وثلاث تذاكر'
        ),
        paragraphs: [
          L(
            'Le visa ne choisit pas l’émirat. L’investisseur, si. Dubaï offre la liquidité la plus profonde et le 4 % DLD. Abu Dhabi, notamment Saadiyat et Yas, combine un droit d’entrée à 2 % et des tickets patrimoniaux. Ras Al Khaimah, autour d’Al Marjan, propose un rendement brut plus élevé dans la lecture Tivela, avec un marché secondaire plus étroit.',
            'The visa does not choose the emirate. The investor does. Dubai offers the deepest liquidity and 4% DLD. Abu Dhabi, notably Saadiyat and Yas, combines a 2% entry fee with wealth tickets. Ras Al Khaimah, around Al Marjan, offers a higher gross yield in the Tivela reading, with a thinner secondary market.',
            'التأشيرة لا تختار الإمارة. المستثمر يفعل. دبي تقدّم أعمق سيولة و4٪ لدائرة الأراضي. أبوظبي، ولا سيما السعديات وياس، تجمع رسم دخول 2٪ وتذاكر ثروة. رأس الخيمة حول المرجان تقدّم عائداً إجمالياً أعلى في قراءة تيڤيلا، مع سوق ثانوية أضيق.'
          )
        ],
        table: {
          caption: L(
            'Lecture indicative Tivela 2026 — médianes et rendements bruts, non contractuels',
            'Indicative Tivela 2026 reading — medians and gross yields, not contractual',
            'قراءة تيڤيلا الإرشادية 2026 — وسيط وعوائد إجمالية، غير تعاقدية'
          ),
          headers: [
            L('Zone', 'Zone', 'المنطقة'),
            L('Médiane indicative', 'Indicative median', 'الوسيط الإرشادي'),
            L('Rendement brut', 'Gross yield', 'العائد الإجمالي'),
            L('Droit d’entrée', 'Entry fee', 'رسم الدخول')
          ],
          rows: [
            [
              L('Dubaï — Dubai Hills', 'Dubai — Dubai Hills', 'دبي — دبي هيلز'),
              L('≈ 24 500 AED/m²', '≈ AED 24,500/m²', '≈ 24 500 درهم/م²'),
              L('6,0 %', '6.0%', '6,0٪'),
              L('DLD 4 %', 'DLD 4%', 'دائرة الأراضي 4٪')
            ],
            [
              L('Abu Dhabi — Saadiyat', 'Abu Dhabi — Saadiyat', 'أبوظبي — السعديات'),
              L('37 946 AED/m²', 'AED 37,946/m²', '37 946 درهم/م²'),
              L('5,2 %', '5.2%', '5,2٪'),
              L('ADM 2 %', 'ADM 2%', '2٪')
            ],
            [
              L('Abu Dhabi — Yas', 'Abu Dhabi — Yas', 'أبوظبي — ياس'),
              L('25 461 AED/m²', 'AED 25,461/m²', '25 461 درهم/م²'),
              L('6,4 %', '6.4%', '6,4٪'),
              L('ADM 2 %', 'ADM 2%', '2٪')
            ],
            [
              L('RAK — Al Marjan', 'RAK — Al Marjan', 'رأس الخيمة — المرجان'),
              L('28 550 AED/m²', 'AED 28,550/m²', '28 550 درهم/م²'),
              L('7,1 %', '7.1%', '7,1٪'),
              L('≈ 2 % acheteur', '≈ 2% buyer', '≈ 2٪ على المشتري')
            ]
          ]
        }
      },
      {
        id: 'fiscalite',
        heading: L(
          '0 % d’impôt locatif personnel, et ce qui reste dû',
          '0% personal rental tax, and what is still due',
          'ضريبة إيجار شخصية 0٪، وما يبقى مستحقاً'
        ),
        paragraphs: [
          L(
            'Les particuliers ne sont en principe pas imposés sur le revenu locatif aux Émirats. Cela ne signifie pas « zéro coût » : charges de service, gestion, vacance, frais d’entrée et, pour une société, l’impôt sur les sociétés le cas échéant. Un MRE qui compare avec le Maroc doit aussi lire l’Office des Changes et la fiscalité de résidence, pas seulement le 0 % local.',
            'Individuals are in principle not taxed on rental income in the UAE. That does not mean “zero cost”: service charges, management, vacancy, entry fees and, for a company, corporate tax where applicable. An MRE comparing with Morocco must also read the Foreign Exchange Office and residence taxation, not only the local 0%.',
            'الأفراد مبدئياً غير خاضعين للضريبة على دخل الإيجار في الإمارات. هذا لا يعني «صفر تكلفة»: رسوم الخدمة والإدارة والشغور ورسوم الدخول، وللشركة ضريبة الشركات عند الاقتضاء. مغربي العالم الذي يقارن مع المغرب يجب أن يقرأ أيضاً مكتب الصرف وضريبة الإقامة، لا نسبة 0٪ المحلية وحدها.'
          ),
          L(
            'Les programmes Tivela et la carte permettent de voir où le seuil de 2 millions se situe réellement : un studio à JVC n’atteint pas le visa ; une résidence à Yas ou un lot à Al Marjan peuvent l’atteindre, avec des liquidités et des charges différentes.',
            'Tivela programmes and the map show where the 2 million threshold actually sits: a JVC studio does not reach the visa; a Yas residence or an Al Marjan unit may, with different liquidity and charges.',
            'تُظهر برامج تيڤيلا والخريطة أين تقع عتبة المليونين فعلاً: استوديو في قرية جميرا لا يبلغ التأشيرة؛ إقامة في ياس أو وحدة في المرجان قد تبلغها، مع سيولة ورسوم مختلفة.'
          )
        ]
      }
    ],
    faq: [
      {
        q: L(
          'Le Golden Visa est-il automatique dès 2 millions d’AED ?',
          'Is the Golden Visa automatic from AED 2 million?',
          'هل الإقامة الذهبية تلقائية من مليوني درهم؟'
        ),
        a: L(
          'Non. Le seuil est une condition nécessaire, pas une décision. Enregistrement au nom du demandeur, nature du bien, financement et pièces de l’autorité compétente restent à réunir.',
          'No. The threshold is a necessary condition, not a decision. Registration in the applicant’s name, the nature of the asset, financing and the competent authority’s documents still have to be assembled.',
          'لا. العتبة شرط لازم وليست قراراً. التسجيل باسم مقدّم الطلب وطبيعة العقار والتمويل ووثائق السلطة المختصة تبقى واجبة الجمع.'
        )
      },
      {
        q: L(
          'Un bien off-plan à 2 millions ouvre-t-il le visa immédiatement ?',
          'Does a 2 million off-plan unit open the visa immediately?',
          'هل تفتح وحدة على الخارطة بمليونين التأشيرة فوراً؟'
        ),
        a: L(
          'Pas toujours. L’off-plan peut être admis auprès d’un promoteur autorisé, mais Abu Dhabi demande la preuve de 2 millions déjà versés. Confirmez la règle de l’émirat avant de réserver.',
          'Not always. Off-plan can be accepted from an authorised developer, but Abu Dhabi asks for proof that 2 million has already been paid. Confirm the emirate’s rule before reserving.',
          'ليس دائماً. قد يُقبل الشراء على الخارطة لدى مطوّر مرخّص، لكن أبوظبي تطلب إثبات دفع مليونين مسبقاً. أكّد قاعدة الإمارة قبل الحجز.'
        )
      },
      {
        q: L(
          'Abu Dhabi coûte-t-il moins cher à l’entrée que Dubaï ?',
          'Is Abu Dhabi cheaper to enter than Dubai?',
          'هل أبوظبي أرخص دخولاً من دبي؟'
        ),
        a: L(
          'Sur le droit de transfert, oui dans la lecture Tivela : 2 % ADM contre 4 % DLD. Le ticket au mètre carré, les charges et la liquidité peuvent inverser l’avantage selon la zone.',
          'On the transfer fee, yes in the Tivela reading: 2% ADM versus 4% DLD. Price per square metre, charges and liquidity can reverse the advantage depending on the zone.',
          'على رسم النقل، نعم في قراءة تيڤيلا: 2٪ مقابل 4٪. سعر المتر والرسوم والسيولة قد تعكس الميزة حسب المنطقة.'
        )
      }
    ],
    conversions: [
      {
        href: '/programmes',
        kicker: L('Off-plan', 'Off-plan', 'على الخارطة'),
        title: L('Voir les programmes et le seuil visa', 'See programmes and the visa threshold', 'شاهد البرامج وعتبة التأشيرة'),
        body: L(
          'Le hub programmes indique ticket, plan de paiement et éligibilité Golden Visa indicative.',
          'The programmes hub shows ticket, payment plan and indicative Golden Visa eligibility.',
          'يعرض مركز البرامج التذكرة وخطة الدفع وأهلية الإقامة الذهبية الإرشادية.'
        ),
        cta: L('Ouvrir les programmes', 'Open programmes', 'افتح البرامج')
      },
      {
        href: '/carte',
        kicker: L('Carte', 'Map', 'الخريطة'),
        title: L('Comparer les hubs sur la carte', 'Compare the hubs on the map', 'قارن المراكز على الخريطة'),
        body: L(
          'Dubaï, Abu Dhabi, Ras Al Khaimah et Charjah se lisent ensemble, avec les frais d’émirat.',
          'Dubai, Abu Dhabi, Ras Al Khaimah and Sharjah are read together, with emirate fees.',
          'تُقرأ دبي وأبوظبي ورأس الخيمة والشارقة معاً، مع رسوم الإمارة.'
        ),
        cta: L('Ouvrir la carte', 'Open the map', 'افتح الخريطة')
      }
    ],
    related: ['service-charges-dld-dubai-frais-caches', 'investir-maroc-vs-emirats-rendement-net-2026']
  },
  {
    slug: 'investir-maroc-vs-emirats-rendement-net-2026',
    categories: ['morocco', 'uae', 'investor'],
    readingMinutes: 13,
    published: '2026-06-10',
    updated: '2026-12-18',
    image: '/media/editorial/hero-daylight.jpg',
    imageAlt: L(
      'Villa contemporaine en lumière du jour, arbitrage patrimonial Maroc et Émirats',
      'Contemporary villa in daylight, a Morocco and UAE wealth allocation',
      'فيلا معاصرة في ضوء النهار، مفاضلة ثروة بين المغرب والإمارات'
    ),
    title: L(
      'Arbitrage Maroc ↔ Émirats : rendement net, fiscalité, devises et liquidité pour un investisseur francophone / MRE',
      'Morocco ↔ UAE allocation: net yield, tax, currencies and liquidity for a French-speaking / MRE investor',
      'مفاضلة المغرب ↔ الإمارات: العائد الصافي والضريبة والعملات والسيولة لمستثمر ناطق بالفرنسية / مغربي العالم'
    ),
    dek: L(
      'Casablanca, Marrakech et Tanger ne se comparent pas à Dubaï comme deux pourcentages de brochure. Il faut lire le net, la devise, la liquidité et, pour un MRE, l’Office des Changes.',
      'Casablanca, Marrakech and Tangier do not compare with Dubai as two brochure percentages. Net yield, currency, liquidity and, for an MRE, the Foreign Exchange Office all have to be read.',
      'الدار البيضاء ومراكش وطنجة لا تُقارن بدبي كنسبتين في كتيّب. يجب قراءة الصافي والعملة والسيولة، ولمغربي العالم، مكتب الصرف.'
    ),
    metaTitle: L(
      'Investir Maroc vs Émirats 2026 : rendement net, devises, MRE | Tivela',
      'Invest Morocco vs UAE 2026: net yield, currencies, MRE | Tivela',
      'الاستثمار المغرب مقابل الإمارات 2026: العائد الصافي والعملات | تيڤيلا'
    ),
    metaDescription: L(
      'Comparatif indicatif Casablanca, Bouskoura, Marrakech, Tanger vs Dubaï, Abu Dhabi, RAK, Charjah : rendement, fiscalité, MAD/AED, liquidité, Office des Changes.',
      'Indicative comparison of Casablanca, Bouskoura, Marrakech, Tangier vs Dubai, Abu Dhabi, RAK, Sharjah: yield, tax, MAD/AED, liquidity, Foreign Exchange Office.',
      'مقارنة إرشادية للدار البيضاء وبوسكورة ومراكش وطنجة مقابل دبي وأبوظبي ورأس الخيمة والشارقة: العائد والضريبة والدرهم والعملة والسيولة ومكتب الصرف.'
    ),
    takeaways: [
      L(
        'Les rendements bruts EAU sont souvent plus élevés ; le net dépend des charges, de la vacance et des frais d’entrée (6,6 % Maroc vs 2 à 4 % EAU).',
        'UAE gross yields are often higher; net yield depends on charges, vacancy and entry fees (6.6% Morocco vs 2 to 4% UAE).',
        'العوائد الإجمالية في الإمارات غالباً أعلى؛ الصافي يعتمد على الرسوم والشغور ورسوم الدخول (6,6٪ المغرب مقابل 2 إلى 4٪ الإمارات).'
      ),
      L(
        'L’AED est ancré au dollar ; le MAD suit un régime de change administré. Pour un MRE, la garantie de retransfert se prépare à l’achat, pas à la revente.',
        'The AED is pegged to the dollar; the MAD follows an administered exchange regime. For an MRE, the repatriation guarantee is prepared at purchase, not at resale.',
        'الدرهم الإماراتي مربوط بالدولار؛ والدرهم المغربي يتبع نظام صرف موجّه. لمغربي العالم يُعد ضمان التحويل عند الشراء، لا عند إعادة البيع.'
      ),
      L(
        'La liquidité dubaïote n’a pas d’équivalent à Bouskoura ou à la Palmeraie. Un rendement plus élevé sur un marché étroit n’est pas un rendement plus sûr.',
        'Dubai liquidity has no equivalent in Bouskoura or the Palmeraie. A higher yield on a thin market is not a safer yield.',
        'سيولة دبي لا مقابل لها في بوسكورة أو النخيل. عائد أعلى في سوق ضيقة ليس عائداً أكثر أماناً.'
      )
    ],
    sections: [
      {
        id: 'tableau',
        heading: L(
          'Huit places, une lecture indicative 2026',
          'Eight places, one indicative 2026 reading',
          'ثماني ساحات، قراءة إرشادية واحدة لسنة 2026'
        ),
        paragraphs: [
          L(
            'Les chiffres ci-dessous reprennent les médianes et rendements bruts des zones Tivela. Ils sont indicatifs, issus d’agrégats de marché, et ne constituent ni une offre ni une expertise. Le net se calcule ensuite, dossier par dossier.',
            'The figures below reuse Tivela zone medians and gross yields. They are indicative, drawn from market aggregates, and are neither an offer nor a valuation. Net yield is then computed file by file.',
            'الأرقام أدناه تعيد وسيط المناطق وعوائدها الإجمالية لدى تيڤيلا. إنها إرشادية، مستمدة من مجاميع السوق، وليست عرضاً ولا خبرة. يُحسب الصافي بعد ذلك ملفاً بملف.'
          )
        ],
        table: {
          caption: L(
            'Médianes et rendements bruts indicatifs — Tivela, lecture 2026',
            'Indicative medians and gross yields — Tivela, 2026 reading',
            'وسيط وعوائد إجمالية إرشادية — تيڤيلا، قراءة 2026'
          ),
          headers: [
            L('Place', 'Place', 'الساحة'),
            L('Médiane', 'Median', 'الوسيط'),
            L('Brut', 'Gross', 'الإجمالي'),
            L('Entrée indicative', 'Indicative entry', 'الدخول الإرشادي')
          ],
          rows: [
            [
              L('Casablanca — Casa Anfa', 'Casablanca — Casa Anfa', 'الدار البيضاء — أنفا'),
              L('24 500 MAD/m²', 'MAD 24,500/m²', '24 500 درهم/م²'),
              L('4,3 %', '4.3%', '4,3٪'),
              L('≈ 6,6 %', '≈ 6.6%', '≈ 6,6٪')
            ],
            [
              L('Casablanca — Bouskoura Golf', 'Casablanca — Bouskoura Golf', 'الدار البيضاء — بوسكورة جولف'),
              L('15 800 MAD/m²', 'MAD 15,800/m²', '15 800 درهم/م²'),
              L('4,9 %', '4.9%', '4,9٪'),
              L('≈ 6,6 %', '≈ 6.6%', '≈ 6,6٪')
            ],
            [
              L('Marrakech — Palmeraie', 'Marrakech — Palmeraie', 'مراكش — النخيل'),
              L('27 500 MAD/m²', 'MAD 27,500/m²', '27 500 درهم/م²'),
              L('5,4 %', '5.4%', '5,4٪'),
              L('≈ 6,6 %', '≈ 6.6%', '≈ 6,6٪')
            ],
            [
              L('Tanger — Malabata', 'Tangier — Malabata', 'طنجة — مالاباطا'),
              L('18 500 MAD/m²', 'MAD 18,500/m²', '18 500 درهم/م²'),
              L('5,2 %', '5.2%', '5,2٪'),
              L('≈ 6,6 %', '≈ 6.6%', '≈ 6,6٪')
            ],
            [
              L('Dubaï — JVC', 'Dubai — JVC', 'دبي — قرية جميرا'),
              L('≈ 12 900 AED/m²', '≈ AED 12,900/m²', '≈ 12 900 درهم إماراتي/م²'),
              L('7,2 %', '7.2%', '7,2٪'),
              L('DLD 4 %', 'DLD 4%', '4٪')
            ],
            [
              L('Abu Dhabi — Yas', 'Abu Dhabi — Yas', 'أبوظبي — ياس'),
              L('25 461 AED/m²', 'AED 25,461/m²', '25 461 درهم إماراتي/م²'),
              L('6,4 %', '6.4%', '6,4٪'),
              L('ADM 2 %', 'ADM 2%', '2٪')
            ],
            [
              L('RAK — Al Marjan', 'RAK — Al Marjan', 'رأس الخيمة — المرجان'),
              L('28 550 AED/m²', 'AED 28,550/m²', '28 550 درهم إماراتي/م²'),
              L('7,1 %', '7.1%', '7,1٪'),
              L('≈ 2 %', '≈ 2%', '≈ 2٪')
            ],
            [
              L('Charjah — Aljada', 'Sharjah — Aljada', 'الشارقة — الجادة'),
              L('12 020 AED/m²', 'AED 12,020/m²', '12 020 درهم إماراتي/م²'),
              L('7,4 %', '7.4%', '7,4٪'),
              L('≈ 2 %', '≈ 2%', '≈ 2٪')
            ]
          ]
        }
      },
      {
        id: 'fiscalite',
        heading: L(
          'Fiscalité : deux systèmes, pas un slogan',
          'Tax: two systems, not a slogan',
          'الضريبة: نظامان، لا شعار'
        ),
        paragraphs: [
          L(
            'Au Maroc, l’acquisition d’un logement se lit autour de 6,6 %, puis la détention et la plus-value suivent le droit fiscal marocain. Aux Émirats, le particulier n’est en principe pas imposé sur le revenu locatif ; l’entrée coûte 2 à 4 % selon l’émirat, et les charges de service pèsent chaque année.',
            'In Morocco, acquiring a dwelling reads around 6.6%, then holding and capital gains follow Moroccan tax law. In the UAE, an individual is in principle not taxed on rental income; entry costs 2 to 4% depending on the emirate, and service charges weigh every year.',
            'في المغرب يُقرأ اقتناء المسكن حول 6,6٪، ثم تتبع الحيازة وفائض القيمة القانون الجبائي المغربي. في الإمارات لا يُفرض على الفرد مبدئياً ضريبة على دخل الإيجار؛ الدخول يكلّف 2 إلى 4٪ حسب الإمارة، ورسوم الخدمة تثقل كل سنة.'
          ),
          L(
            'Un résident fiscal marocain, un MRE et un non-résident n’ont pas la même lecture. La convention, le lieu de résidence et l’usage du bien (résidence, location longue, saisonnier) changent le net. Tivela ne substitue pas un conseil fiscal.',
            'A Moroccan tax resident, an MRE and a non-resident do not have the same reading. Treaty, residence and use of the asset (home, long let, seasonal) change the net. Tivela does not replace tax advice.',
            'المقيم الجبائي المغربي ومغربي العالم وغير المقيم ليست لهم القراءة نفسها. الاتفاقية ومكان الإقامة واستعمال العقار (سكن، إيجار طويل، موسمي) تغيّر الصافي. تيڤيلا لا تعوّض استشارة جبائية.'
          )
        ]
      },
      {
        id: 'devises',
        heading: L(
          'Devises, Office des Changes, liquidité',
          'Currencies, Foreign Exchange Office, liquidity',
          'العملات ومكتب الصرف والسيولة'
        ),
        paragraphs: [
          L(
            'L’AED est ancré au dollar américain. Le MAD n’est pas librement convertible : un MRE ou un investisseur étranger qui finance en devises doit conserver l’attestation bancaire, les avis de crédit et l’acte pour la garantie de retransfert de l’Office des Changes. Sans cette chaîne, la sortie du capital devient un sujet, même si le bien s’est bien vendu.',
            'The AED is pegged to the US dollar. The MAD is not freely convertible: an MRE or foreign investor funding in foreign currency must keep the bank certificate, credit advices and deed for the Foreign Exchange Office repatriation guarantee. Without that chain, capital exit becomes an issue even if the asset sold well.',
            'الدرهم الإماراتي مربوط بالدولار الأمريكي. الدرهم المغربي غير قابل للتحويل بحرية: مغربي العالم أو المستثمر الأجنبي الذي يموّل بالعملة يجب أن يحتفظ بالشهادة البنكية وإشعارات القيد والعقد لضمان التحويل لدى مكتب الصرف. بدون هذه السلسلة يصبح خروج رأس المال موضوعاً حتى لو بيع العقار جيداً.'
          ),
          L(
            'La liquidité n’est pas le rendement. Dubaï et, dans une moindre mesure, Abu Dhabi offrent un marché secondaire profond. Bouskoura, la Palmeraie ou Al Marjan peuvent offrir un meilleur brut ou un meilleur usage, avec un délai de revente plus long. La carte Tivela sert à lire ces écarts de place, pas à promettre une sortie.',
            'Liquidity is not yield. Dubai and, to a lesser extent, Abu Dhabi offer a deep secondary market. Bouskoura, the Palmeraie or Al Marjan may offer a better gross yield or a better use, with a longer resale time. The Tivela map is there to read those place gaps, not to promise an exit.',
            'السيولة ليست العائد. دبي، وبدرجة أقل أبوظبي، تقدّمان سوقاً ثانوية عميقة. بوسكورة أو النخيل أو المرجان قد تقدّم إجمالياً أفضل أو استعمالاً أفضل، مع أجل إعادة بيع أطول. خريطة تيڤيلا لقراءة هذه الفوارق المكانية، لا للوعد بالخروج.'
          )
        ]
      },
      {
        id: 'arbitrage',
        heading: L(
          'Comment poser l’arbitrage sans se raconter d’histoire',
          'How to set the allocation without telling yourself a story',
          'كيف تضع المفاضلة دون أن تروي لنفسك قصة'
        ),
        paragraphs: [
          L(
            'Un investisseur francophone ou MRE gagne à séparer trois questions : où vivre ou loger la famille, où placer un capital liquide, où chercher du rendement. Le Maroc répond souvent à la première et à une partie de la troisième, avec un ancrage familial et un ticket en MAD. Les Émirats répondent souvent à la liquidité, au visa et au brut, avec des charges à surveiller.',
            'A French-speaking or MRE investor gains by separating three questions: where to live or house the family, where to place liquid capital, where to seek yield. Morocco often answers the first and part of the third, with family anchoring and a MAD ticket. The UAE often answers liquidity, visa and gross yield, with charges to watch.',
            'يربح المستثمر الناطق بالفرنسية أو مغربي العالم بفصل ثلاثة أسئلة: أين يعيش أو يسكن العائلة، أين يضع رأس مال سائل، أين يطلب العائد. المغرب يجيب غالباً عن الأول وجزء من الثالث، مع رسوخ عائلي وتذكرة بالدرهم. الإمارات تجيب غالباً عن السيولة والتأشيرة والإجمالي، مع رسوم يجب مراقبتها.'
          ),
          L(
            'Les guides marché Tivela et la carte permettent de poser ces trois questions sur des zones réelles — Casa Anfa, Bouskoura, Palmeraie, Malabata, JVC, Yas, Al Marjan, Aljada — plutôt que sur deux pays abstraits.',
            'The Tivela market guides and the map let those three questions be asked on real zones — Casa Anfa, Bouskoura, Palmeraie, Malabata, JVC, Yas, Al Marjan, Aljada — rather than on two abstract countries.',
            'تتيح أدلة سوق تيڤيلا والخريطة طرح هذه الأسئلة الثلاثة على مناطق حقيقية — أنفا وبوسكورة والنخيل ومالاباطا وقرية جميرا وياس والمرجان والجادة — بدل بلدين مجرّدين.'
          )
        ]
      }
    ],
    faq: [
      {
        q: L(
          'Les Émirats rapportent-ils toujours plus que le Maroc ?',
          'Do the UAE always yield more than Morocco?',
          'هل تدر الإمارات دائماً أكثر من المغرب؟'
        ),
        a: L(
          'En brut, souvent oui dans les agrégats Tivela. En net, l’écart se réduit avec les charges, la vacance et l’usage. Un bien familial à Bouskoura ne se juge pas comme un studio à JVC.',
          'On a gross basis, often yes in Tivela aggregates. On a net basis, the gap narrows with charges, vacancy and use. A family home in Bouskoura is not judged like a JVC studio.',
          'إجمالياً، غالباً نعم في مجاميع تيڤيلا. صافياً، يضيق الفارق مع الرسوم والشغور والاستعمال. مسكن عائلي في بوسكورة لا يُحكم كاستوديو في قرية جميرا.'
        )
      },
      {
        q: L(
          'Un MRE peut-il rapatrier le produit d’une vente au Maroc ?',
          'Can an MRE repatriate the proceeds of a sale in Morocco?',
          'هل يمكن لمغربي العالم تحويل حصيلة بيع في المغرب؟'
        ),
        a: L(
          'La garantie de retransfert suppose un investissement financé en devises, avec attestation bancaire et pièces conservées. Le dossier se prépare à l’achat. L’Office des Changes reste l’autorité compétente.',
          'The repatriation guarantee assumes an investment funded in foreign currency, with a bank certificate and retained documents. The file is prepared at purchase. The Foreign Exchange Office remains the competent authority.',
          'ضمان التحويل يفترض استثماراً مموّلاً بالعملة، مع شهادة بنكية ووثائق محفوظة. يُعد الملف عند الشراء. يبقى مكتب الصرف السلطة المختصة.'
        )
      },
      {
        q: L(
          'Faut-il choisir un seul pays ?',
          'Must one country be chosen?',
          'هل يجب اختيار بلد واحد؟'
        ),
        a: L(
          'Non. Beaucoup de dossiers MRE combinent un ancrage marocain et une poche EAU plus liquide. Le mémo d’investissement Tivela pose cet arbitrage avec des chiffres indicatifs, avant la carte et les guides marché.',
          'No. Many MRE files combine a Moroccan anchor and a more liquid UAE sleeve. The Tivela investment memo sets that allocation with indicative figures, before the map and the market guides.',
          'لا. كثير من ملفات مغاربة العالم تجمع رسوخاً مغربياً وجيبة إماراتية أكثر سيولة. تضع مذكرة استثمار تيڤيلا هذه المفاضلة بأرقام إرشادية، قبل الخريطة وأدلة السوق.'
        )
      }
    ],
    conversions: [
      {
        href: '/carte',
        kicker: L('Carte', 'Map', 'الخريطة'),
        title: L('Lire les deux rives sur la carte', 'Read both shores on the map', 'اقرأ الضفتين على الخريطة'),
        body: L(
          'Maroc et quatre émirats, médianes, rendements et frais d’entrée, dans une même lecture.',
          'Morocco and four emirates, medians, yields and entry fees, in one reading.',
          'المغرب وأربع إمارات، الوسيط والعوائد ورسوم الدخول، في قراءة واحدة.'
        ),
        cta: L('Ouvrir la carte', 'Open the map', 'افتح الخريطة')
      },
      {
        href: '/memo',
        kicker: L('Mémo d’investissement', 'Investment memo', 'مذكرة الاستثمار'),
        title: L('Poser le verdict avant le comité', 'Set the verdict before committee', 'ضع الحكم قبل اللجنة'),
        body: L(
          'Le mémo institutionnel calcule valorisation, coût tout compris et rendement indicatif pour l’arbitrage Maroc ↔ Émirats.',
          'The institutional memo computes valuation, all-in cost and indicative yield for the Morocco ↔ UAE allocation.',
          'تحسب المذكرة المؤسسية التقييم والكلفة الإجمالية والعائد الإرشادي لمفاضلة المغرب والإمارات.'
        ),
        cta: L('Ouvrir le mémo', 'Open the memo', 'افتح المذكرة')
      }
    ],
    related: ['frais-notaire-maroc-eviter-pieges', 'golden-visa-eau-2m-aed-dubai-abu-dhabi-rak']
  }
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((guide) => guide.slug === slug) ?? PILLAR_GUIDES.find((guide) => guide.slug === slug);
}

export function getRelatedGuides(guide: Guide): Guide[] {
  return guide.related.map((slug) => getGuide(slug)).filter((item): item is Guide => Boolean(item));
}

export function guidesByCategory(category: GuideCategory | 'all'): Guide[] {
  if (category === 'all') return GUIDES;
  return GUIDES.filter((guide) => guide.categories.includes(category));
}
