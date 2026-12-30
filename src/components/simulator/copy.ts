import type { SimulatorLocale, SimulatorTab, UaeEmirate } from './calc';

export interface SimulatorCopy {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  titleBefore: string;
  titleAccent: string;
  titleAfter: string;
  subtitle: string;
  disclaimer: string;
  tabNotaire: string;
  tabCredit: string;
  tabUae: string;
  tabCout: string;
  currency: string;
  price: string;
  result: string;
  totalFees: string;
  totalAcquisition: string;
  effectiveRate: string;
  registration: string;
  registrationHint: string;
  conservation: string;
  conservationHint: string;
  honoraires: string;
  honorairesHint: string;
  tva: string;
  certificat: string;
  timbres: string;
  timbresHint: string;
  retransferTitle: string;
  retransferBody: string;
  notaireLead: string;
  creditLead: string;
  uaeLead: string;
  downPayment: string;
  rate: string;
  duration: string;
  years: string;
  monthly: string;
  totalInterest: string;
  loanAmount: string;
  minIncome: string;
  minIncomeHint: string;
  mreHint: string;
  emirate: string;
  dubai: string;
  abudhabi: string;
  rak: string;
  transferFee: string;
  trustee: string;
  goldenVisa: string;
  goldenVisaOk: string;
  goldenVisaNeed: string;
  goldenVisaHint: string;
  rent: string;
  charges: string;
  netCashflow: string;
  netYield: string;
  taxNote: string;
  faqTitle: string;
  faq: { q: string; a: string }[];
  ctaTitle: string;
  ctaBody: string;
  name: string;
  phone: string;
  email: string;
  submit: string;
  sending: string;
  success: string;
  error: string;
  summaryLabel: string;
}

export const SIMULATOR_COPY: Record<SimulatorLocale, SimulatorCopy> = {
  fr: {
    metaTitle: 'Frais de notaire Maroc 2026, crédit MRE & DLD Dubaï Golden Visa — Tivela',
    metaDescription:
      'Simulateur frais de notaire Maroc, crédit immobilier Maroc MRE et frais DLD Dubaï, ADM Abu Dhabi, RAK. Éligibilité Golden Visa 10 ans, cash-flow net, MAD/EUR.',
    eyebrow: 'Hub simulateurs · Maroc & Émirats',
    titleBefore: 'Chiffrez l’acquisition,',
    titleAccent: 'avant',
    titleAfter: 'la visite.',
    subtitle:
      'Frais de notaire Maroc 2026, mensualité de crédit MRE et coûts d’entrée à Dubaï, Abu Dhabi et Ras Al Khaimah — avec le seuil Golden Visa.',
    disclaimer:
      'Calculs indicatifs 2026. Les barèmes notariaux, bancaires et administratifs peuvent varier selon le dossier. Demandez un décompte écrit avant de signer.',
    tabNotaire: 'Frais de notaire Maroc',
    tabCredit: 'Crédit Maroc & MRE',
    tabUae: 'Émirats & Golden Visa',
    tabCout: 'Coût réel',
    currency: 'Devise',
    price: 'Prix du bien',
    result: 'Synthèse',
    totalFees: 'Frais totaux',
    totalAcquisition: 'Coût d’acquisition',
    effectiveRate: 'Taux effectif',
    registration: 'Droits d’enregistrement',
    registrationHint: '4 % du prix — logement, CGI.',
    conservation: 'Conservation foncière',
    conservationHint: '1,5 % + 100 MAD de droit fixe, minimum 500 MAD.',
    honoraires: 'Honoraires notaire HT',
    honorairesHint: 'Barème dégressif par tranches, minimum 1 500 MAD.',
    tva: 'TVA 10 % sur honoraires',
    certificat: 'Certificat de propriété',
    timbres: 'Timbres & débours',
    timbresHint: 'Forfait indicatif copies, timbres et formalités.',
    retransferTitle: 'Garantie de retransfert — Office des Changes',
    retransferBody:
      'MRE et acquéreurs étrangers : un investissement financé en dirhams convertibles, avec attestation bancaire, ouvre droit à la garantie de retransfert du capital et des plus-values. Conservez les avis de crédit et l’acte pour le dossier Office des Changes.',
    notaireLead: 'Décomposition exacte des frais d’acquisition au Maroc, logement classique.',
    creditLead: 'Mensualité, coût du crédit et revenu net minimum selon le taux d’endettement de 33 %.',
    uaeLead: 'Frais d’enregistrement par émirat, seuil Golden Visa 2 000 000 AED et cash-flow net à 0 % d’impôt locatif.',
    downPayment: 'Apport',
    rate: 'Taux annuel',
    duration: 'Durée',
    years: 'ans',
    monthly: 'Mensualité',
    totalInterest: 'Coût total des intérêts',
    loanAmount: 'Montant emprunté',
    minIncome: 'Revenu net minimum recommandé',
    minIncomeHint: 'Mensualité ÷ 33 % — règle d’endettement indicative des banques marocaines.',
    mreHint: 'Les MRE se voient souvent demander 30 % d’apport. Ajustez le curseur selon votre banque.',
    emirate: 'Émirat',
    dubai: 'Dubaï — DLD 4 % + trustee',
    abudhabi: 'Abu Dhabi — ADM 2 %',
    rak: 'Ras Al Khaimah — 4 %',
    transferFee: 'Droits d’enregistrement',
    trustee: 'Frais trustee',
    goldenVisa: 'Golden Visa 10 ans',
    goldenVisaOk: 'Éligible — valeur ≥ 2 000 000 AED',
    goldenVisaNeed: 'Encore {gap} pour le seuil Golden Visa',
    goldenVisaHint: 'Seuil fédéral : un ou plusieurs biens totalisant 2 000 000 AED, enregistrés à votre nom.',
    rent: 'Loyer mensuel estimé',
    charges: 'Charges & vacance',
    netCashflow: 'Cash-flow net mensuel',
    netYield: 'Rendement net',
    taxNote: 'Projection à 0 % d’impôt sur le revenu locatif aux Émirats, hors financement.',
    faqTitle: 'Questions fréquentes',
    faq: [
      {
        q: 'Comment calculer les frais de notaire au Maroc en 2026 ?',
        a: 'Pour un logement, comptez 4 % de droits d’enregistrement, 1,5 % + 100 MAD de conservation foncière (minimum 500 MAD), les honoraires notariaux dégressifs + TVA 10 %, plus timbres et débours. L’enveloppe se situe souvent entre 6 % et 7 % du prix, autour de 6,6 % vers 1 million de dirhams.'
      },
      {
        q: 'Un MRE peut-il obtenir un crédit immobilier au Maroc ?',
        a: 'Oui. Les banques financent les MRE, souvent avec un apport plus élevé. Ce simulateur calcule la mensualité, le coût des intérêts et le revenu net minimum pour un taux d’endettement de 33 %.'
      },
      {
        q: 'Quels sont les frais DLD à Dubaï et le seuil Golden Visa ?',
        a: 'À Dubaï, le DLD prélève 4 % plus le titre de propriété à 250 AED. Le trustee facture 4 000 AED + TVA dès 500 000 AED, ou 2 000 AED + TVA en dessous, soit 4 200 ou 2 100 AED. Un investissement immobilier d’au moins 2 000 000 AED peut ouvrir le Golden Visa de 10 ans, sous conditions d’enregistrement à votre nom.'
      },
      {
        q: 'Abu Dhabi et Ras Al Khaimah coûtent-ils moins cher à l’achat ?',
        a: 'Abu Dhabi applique 2 % ADM. Ras Al Khaimah affiche 4 % au total, souvent 2 % acheteur et 2 % vendeur. Le seuil Golden Visa reste fédéral à 2 000 000 AED.'
      }
    ],
    ctaTitle: 'Recevoir cette simulation complète + sélection de biens adaptés sur WhatsApp',
    ctaBody: 'Un conseiller Tivela reprend vos chiffres, vérifie le financement et vous envoie une short-list Maroc ou Émirats.',
    name: 'Nom',
    phone: 'WhatsApp / téléphone',
    email: 'Email',
    submit: 'Recevoir sur WhatsApp',
    sending: 'Envoi…',
    success: 'Demande envoyée. Un conseiller Tivela vous recontacte avec la simulation.',
    error: 'Envoi impossible pour le moment. Réessayez ou écrivez-nous depuis la page contact.',
    summaryLabel: 'Simulation jointe'
  },
  en: {
    metaTitle: 'Morocco notary fees 2026, MRE mortgage & Dubai DLD Golden Visa — Tivela',
    metaDescription:
      'Morocco notary fee calculator, Morocco MRE mortgage simulator, Dubai DLD, Abu Dhabi ADM and RAK fees. 10-year Golden Visa checker and net cash-flow, MAD/EUR.',
    eyebrow: 'Calculator hub · Morocco & UAE',
    titleBefore: 'Price the acquisition,',
    titleAccent: 'before',
    titleAfter: 'the viewing.',
    subtitle:
      'Morocco notary fees 2026, MRE mortgage payments, and entry costs in Dubai, Abu Dhabi and Ras Al Khaimah — including the Golden Visa threshold.',
    disclaimer:
      'Indicative 2026 figures. Notary, bank and land-department schedules can vary by file. Request a written statement before signing.',
    tabNotaire: 'Morocco notary fees',
    tabCredit: 'Morocco & MRE mortgage',
    tabUae: 'UAE & Golden Visa',
    tabCout: 'True cost',
    currency: 'Currency',
    price: 'Property price',
    result: 'Summary',
    totalFees: 'Total fees',
    totalAcquisition: 'Acquisition cost',
    effectiveRate: 'Effective rate',
    registration: 'Registration duties',
    registrationHint: '4% of price — residential, CGI.',
    conservation: 'Land registry',
    conservationHint: '1.5% + MAD 100 fixed duty, minimum MAD 500.',
    honoraires: 'Notary fees excl. VAT',
    honorairesHint: 'Degressive scale by bracket, MAD 1,500 minimum.',
    tva: '10% VAT on notary fees',
    certificat: 'Title certificate',
    timbres: 'Stamps & disbursements',
    timbresHint: 'Indicative allowance for copies, stamps and filings.',
    retransferTitle: 'Retransfer guarantee — Office des Changes',
    retransferBody:
      'MRE and foreign buyers: an investment funded in convertible dirhams, with a bank certificate, supports the Office des Changes retransfer guarantee on capital and gains. Keep credit advices and the deed for the file.',
    notaireLead: 'Exact Morocco acquisition-cost breakdown for a standard residence.',
    creditLead: 'Monthly payment, total interest and recommended minimum net income at a 33% debt ratio.',
    uaeLead: 'Registration fees by emirate, AED 2,000,000 Golden Visa threshold, and 0% rental-tax net cash-flow.',
    downPayment: 'Down payment',
    rate: 'Annual rate',
    duration: 'Term',
    years: 'years',
    monthly: 'Monthly payment',
    totalInterest: 'Total interest cost',
    loanAmount: 'Loan amount',
    minIncome: 'Recommended minimum net income',
    minIncomeHint: 'Monthly payment ÷ 33% — indicative Moroccan bank debt ratio.',
    mreHint: 'MRE buyers are often asked for a 30% down payment. Adjust the slider to your bank.',
    emirate: 'Emirate',
    dubai: 'Dubai — DLD 4% + trustee',
    abudhabi: 'Abu Dhabi — ADM 2%',
    rak: 'Ras Al Khaimah — 4%',
    transferFee: 'Registration fee',
    trustee: 'Trustee fee',
    goldenVisa: '10-year Golden Visa',
    goldenVisaOk: 'Eligible — value ≥ AED 2,000,000',
    goldenVisaNeed: '{gap} remaining to the Golden Visa threshold',
    goldenVisaHint: 'Federal threshold: one or more properties totalling AED 2,000,000, registered in your name.',
    rent: 'Estimated monthly rent',
    charges: 'Charges & vacancy',
    netCashflow: 'Net monthly cash-flow',
    netYield: 'Net yield',
    taxNote: 'UAE projection at 0% rental income tax, unlevered.',
    faqTitle: 'Frequently asked questions',
    faq: [
      {
        q: 'How are Morocco notary fees calculated in 2026?',
        a: 'For a residence, budget 4% registration duties, 1.5% + MAD 100 land registry (minimum MAD 500), degressive notary fees + 10% VAT, plus stamps and disbursements. The envelope often lands between 6% and 7% of the price, near 6.6% around MAD 1 million.'
      },
      {
        q: 'Can an MRE get a mortgage in Morocco?',
        a: 'Yes. Moroccan banks finance MRE buyers, often with a higher down payment. This simulator returns the monthly payment, total interest and minimum net income at a 33% debt ratio.'
      },
      {
        q: 'What are Dubai DLD fees and the Golden Visa threshold?',
        a: 'Dubai DLD charges 4% plus an AED 250 title deed. The trustee charges AED 4,000 + VAT from AED 500,000, or AED 2,000 + VAT below that, so AED 4,200 or AED 2,100. A property investment of at least AED 2,000,000 can support the 10-year Golden Visa, subject to registration in your name.'
      },
      {
        q: 'Are Abu Dhabi and Ras Al Khaimah cheaper to buy in?',
        a: 'Abu Dhabi applies 2% ADM. Ras Al Khaimah shows 4% in total, often 2% buyer and 2% seller. The Golden Visa threshold remains federal at AED 2,000,000.'
      }
    ],
    ctaTitle: 'Receive this full simulation + a matching property selection on WhatsApp',
    ctaBody: 'A Tivela advisor reviews your figures, checks financing and sends a Morocco or UAE short-list.',
    name: 'Name',
    phone: 'WhatsApp / phone',
    email: 'Email',
    submit: 'Receive on WhatsApp',
    sending: 'Sending…',
    success: 'Request sent. A Tivela advisor will follow up with the simulation.',
    error: 'Unable to send right now. Try again or write to us from the contact page.',
    summaryLabel: 'Attached simulation'
  },
  ar: {
    metaTitle: 'رسوم الموثق في المغرب 2026 وقرض MRE ورسوم دائرة الأراضي ودبي والإقامة الذهبية — Tivela',
    metaDescription:
      'حاسبة رسوم الموثق في المغرب، محاكي القرض العقاري للمغاربة المقيمين بالخارج، ورسوم دائرة الأراضي في دبي وأبوظبي ورأس الخيمة. أهلية الإقامة الذهبية والتدفق النقدي.',
    eyebrow: 'مركز المحاكيات · المغرب والإمارات',
    titleBefore: 'احسب كلفة الاقتناء،',
    titleAccent: 'قبل',
    titleAfter: 'الزيارة.',
    subtitle:
      'رسوم الموثق في المغرب 2026، قسط قرض المغاربة المقيمين بالخارج، وتكاليف الدخول في دبي وأبوظبي ورأس الخيمة — مع عتبة الإقامة الذهبية.',
    disclaimer:
      'أرقام استرشادية لسنة 2026. قد تختلف جداول الموثق والبنك والدوائر العقارية حسب الملف. اطلب كشفاً مكتوباً قبل التوقيع.',
    tabNotaire: 'رسوم الموثق في المغرب',
    tabCredit: 'قرض المغرب وMRE',
    tabUae: 'الإمارات والإقامة الذهبية',
    tabCout: 'التكلفة الكاملة',
    currency: 'العملة',
    price: 'ثمن العقار',
    result: 'الملخص',
    totalFees: 'مجموع الرسوم',
    totalAcquisition: 'كلفة الاقتناء',
    effectiveRate: 'النسبة الفعلية',
    registration: 'رسوم التسجيل',
    registrationHint: '4٪ من الثمن — سكن، المدونة العامة للضرائب.',
    conservation: 'المحافظة العقارية',
    conservationHint: '1.5٪ + 100 درهم رسم ثابت، بحد أدنى 500 درهم.',
    honoraires: 'أتعاب الموثق دون ضريبة',
    honorairesHint: 'سلم تنازلي حسب الشرائح، بحد أدنى 1 500 درهم.',
    tva: 'ضريبة 10٪ على الأتعاب',
    certificat: 'شهادة الملكية',
    timbres: 'الطوابع والمصاريف',
    timbresHint: 'مبلغ استرشادي للنسخ والطوابع والإجراءات.',
    retransferTitle: 'ضمان إعادة التحويل — مكتب الصرف',
    retransferBody:
      'المغاربة المقيمون بالخارج والمشترون الأجانب: استثمار ممول بالدرهم القابل للتحويل، مع شهادة بنكية، يفتح ضمان إعادة تحويل رأس المال وفائض القيمة. احتفظوا بإشعارات الائتمان والعقد لملف مكتب الصرف.',
    notaireLead: 'تفصيل دقيق لرسوم الاقتناء في المغرب لسكن اعتيادي.',
    creditLead: 'القسط الشهري وكلفة الفائدة والدخل الصافي الأدنى وفق نسبة مديونية 33٪.',
    uaeLead: 'رسوم التسجيل حسب الإمارة، عتبة الإقامة الذهبية 2 000 000 درهم إماراتي، وتدفق نقدي صافٍ بضريبة كراء 0٪.',
    downPayment: 'المساهمة',
    rate: 'النسبة السنوية',
    duration: 'المدة',
    years: 'سنوات',
    monthly: 'القسط الشهري',
    totalInterest: 'مجموع الفوائد',
    loanAmount: 'مبلغ القرض',
    minIncome: 'الدخل الصافي الأدنى الموصى به',
    minIncomeHint: 'القسط ÷ 33٪ — نسبة مديونية استرشادية لدى البنوك المغربية.',
    mreHint: 'غالباً ما يُطلب من المغاربة المقيمين بالخارج مساهمة 30٪. عدّلوا المؤشر حسب البنك.',
    emirate: 'الإمارة',
    dubai: 'دبي — دائرة الأراضي 4٪ + أمين التسجيل',
    abudhabi: 'أبوظبي — 2٪',
    rak: 'رأس الخيمة — 4٪',
    transferFee: 'رسوم التسجيل',
    trustee: 'رسوم الأمين',
    goldenVisa: 'الإقامة الذهبية 10 سنوات',
    goldenVisaOk: 'مؤهل — القيمة ≥ 2 000 000 درهم إماراتي',
    goldenVisaNeed: 'يتبقى {gap} لبلوغ عتبة الإقامة الذهبية',
    goldenVisaHint: 'العتبة الاتحادية: عقار أو أكثر بمجموع 2 000 000 درهم إماراتي، مسجّل باسمكم.',
    rent: 'الكراء الشهري التقديري',
    charges: 'الرسوم والشغور',
    netCashflow: 'التدفق النقدي الشهري الصافي',
    netYield: 'العائد الصافي',
    taxNote: 'توقع إماراتي بضريبة دخل كرائي 0٪، دون تمويل.',
    faqTitle: 'أسئلة شائعة',
    faq: [
      {
        q: 'كيف تُحسب رسوم الموثق في المغرب سنة 2026؟',
        a: 'للسكن، احسبوا 4٪ رسوم تسجيل، و1.5٪ + 100 درهم للمحافظة العقارية (حد أدنى 500 درهم)، وأتعاب الموثق التنازلية + ضريبة 10٪، ثم الطوابع والمصاريف. غالباً ما تتراوح الكلفة بين 6٪ و7٪ من الثمن، وحوالي 6.6٪ قرب مليون درهم.'
      },
      {
        q: 'هل يمكن لمغربي مقيم بالخارج الحصول على قرض عقاري في المغرب؟',
        a: 'نعم. تموّل البنوك المغربية المغاربة المقيمين بالخارج، غالباً بمساهمة أعلى. يحسب هذا المحاكي القسط والفوائد والدخل الصافي الأدنى بنسبة مديونية 33٪.'
      },
      {
        q: 'ما رسوم دائرة الأراضي في دبي وعتبة الإقامة الذهبية؟',
        a: 'تفرض دائرة الأراضي في دبي 4٪ إضافة إلى سند الملكية بـ 250 درهماً. يتقاضى أمين التسجيل 4 000 درهم + الضريبة ابتداءً من 500 000 درهم، أو 2 000 درهم + الضريبة دون ذلك، أي 4 200 أو 2 100 درهم. استثمار عقاري لا يقل عن 2 000 000 درهم إماراتي قد يدعم الإقامة الذهبية لعشر سنوات، بشرط التسجيل باسمكم.'
      },
      {
        q: 'هل الاقتناء في أبوظبي ورأس الخيمة أقل كلفة؟',
        a: 'تطبق أبوظبي 2٪. وتعرض رأس الخيمة 4٪ إجمالاً، غالباً 2٪ على المشتري و2٪ على البائع. تبقى عتبة الإقامة الذهبية اتحادية عند 2 000 000 درهم إماراتي.'
      }
    ],
    ctaTitle: 'استلام هذه المحاكاة كاملة + مجموعة عقارات مناسبة عبر واتساب',
    ctaBody: 'يعيد مستشار Tivela قراءة أرقامكم، ويتحقق من التمويل، ويرسل قائمة مختصرة في المغرب أو الإمارات.',
    name: 'الاسم',
    phone: 'واتساب / الهاتف',
    email: 'البريد الإلكتروني',
    submit: 'الاستلام عبر واتساب',
    sending: 'جارٍ الإرسال…',
    success: 'تم إرسال الطلب. سيعاود مستشار Tivela التواصل مع المحاكاة.',
    error: 'تعذر الإرسال حالياً. أعيدوا المحاولة أو راسلونا من صفحة الاتصال.',
    summaryLabel: 'المحاكاة المرفقة'
  }
};

export function tabLabel(copy: SimulatorCopy, tab: SimulatorTab): string {
  if (tab === 'credit') return copy.tabCredit;
  if (tab === 'uae') return copy.tabUae;
  if (tab === 'cout') return copy.tabCout;
  return copy.tabNotaire;
}

export function emirateLabel(copy: SimulatorCopy, emirate: UaeEmirate): string {
  if (emirate === 'abudhabi') return copy.abudhabi;
  if (emirate === 'rak') return copy.rak;
  return copy.dubai;
}
