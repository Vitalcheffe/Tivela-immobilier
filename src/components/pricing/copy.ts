import type { PlanId, PricingLocale } from '@/lib/pricing';

export interface PlanCopy {
  name: string;
  pitch: string;
  cta: string;
  features: string[];
}

export interface PricingCopy {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  monthly: string;
  annual: string;
  annualSave: string;
  perMonth: string;
  billedAnnual: string;
  oneShot: string;
  recommended: string;
  currency: string;
  addonsEyebrow: string;
  addonsTitle: string;
  addonsLead: string;
  roiEyebrow: string;
  roiTitle: string;
  roiLead: string;
  roiPrice: string;
  roiRate: string;
  roiResult: string;
  roiYears: string;
  faqEyebrow: string;
  faqTitle: string;
  faq: { q: string; a: string }[];
  modalTitle: string;
  modalLead: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  submit: string;
  submitting: string;
  close: string;
  successTitle: string;
  successLead: string;
  whatsapp: string;
  payNow: string;
  error: string;
  workspaceUpgrade: string;
  plans: Record<PlanId, PlanCopy>;
}

export const PRICING_COPY: Record<PricingLocale, PricingCopy> = {
  fr: {
    metaTitle: 'Tarifs agences, agents et promoteurs — Tivela Immobilier',
    metaDescription:
      'Abonnements Tivela en MAD, AED ou EUR : agent indépendant, agence Pro, Elite Casa ↔ Dubaï et programmes neufs. Pack mise en scène vendeur et leads à l’unité.',
    eyebrow: 'Monétisation Tivela',
    title: 'Des plans conçus pour closer, pas pour décorer.',
    subtitle:
      'Profils vérifiés, pitches vendeurs, sièges équipe et leads investisseurs. Une commission moyenne à Bouskoura ou Anfa finance plusieurs années d’abonnement.',
    monthly: 'Mensuel',
    annual: 'Annuel',
    annualSave: '−20%',
    perMonth: '/mois',
    billedAnnual: 'facturé annuellement',
    oneShot: 'paiement unique',
    recommended: 'Recommandé',
    currency: 'Devise',
    addonsEyebrow: 'À l’unité',
    addonsTitle: 'Pack vendeur et leads qualifiés',
    addonsLead: 'Activez un mandat plus vite, ou débloquez un contact vendeur sans changer de plan.',
    roiEyebrow: 'ROI',
    roiTitle: '1 seule commission moyenne à Bouskoura/Anfa couvre 8+ ans d’abonnement Agence Pro',
    roiLead: 'Ajustez le prix de vente et le taux de commission. Le calcul utilise l’abonnement Agence Pro annuel (−20%).',
    roiPrice: 'Prix de vente estimé',
    roiRate: 'Commission',
    roiResult: 'Cette commission couvre',
    roiYears: 'ans d’Agence Pro',
    faqEyebrow: 'FAQ',
    faqTitle: 'Questions fréquentes',
    faq: [
      {
        q: 'Les prix affichés sont-ils TTC ?',
        a: 'Les montants sont indiqués hors taxes, en MAD par défaut, convertis en AED ou EUR selon le taux du jour. La facture définitive est confirmée à l’onboarding.'
      },
      {
        q: 'Puis-je changer de plan en cours d’année ?',
        a: 'Oui. Un upgrade vers Agence Pro, Elite ou Promoteur est pris en compte au prorata. L’équipe Tivela active les sièges et les quotas de pitches sous 24 h ouvrées.'
      },
      {
        q: 'Comment se passe le paiement ?',
        a: 'Vous envoyez une intention d’upgrade. Tivela confirme le plan par WhatsApp VIP. Dès que les liens Stripe ou CMI sont branchés, le même parcours ouvre le paiement en ligne.'
      },
      {
        q: 'Que comprend le Pack Mise en Scène Vendeur ?',
        a: 'Un shooting éditorial, une fiche programme, et une mise en avant courte sur le catalogue. C’est un paiement unique de 2 900 MAD, indépendant de l’abonnement agence.'
      }
    ],
    modalTitle: 'Activer ce plan',
    modalLead: 'Laissez vos coordonnées. Un closer Tivela ouvre l’onboarding VIP et, si le paiement en ligne est configuré, le lien de règlement.',
    name: 'Nom de l’agent ou du contact',
    company: 'Agence ou société',
    email: 'Email professionnel',
    phone: 'Téléphone / WhatsApp',
    submit: 'Confirmer l’intention',
    submitting: 'Envoi…',
    close: 'Fermer',
    successTitle: 'Intention enregistrée',
    successLead: 'Votre demande est dans le pipeline commercial. Poursuivez l’onboarding VIP sur WhatsApp.',
    whatsapp: 'Ouvrir WhatsApp VIP',
    payNow: 'Payer en ligne',
    error: 'Impossible d’enregistrer l’intention. Réessayez ou écrivez-nous sur WhatsApp.',
    workspaceUpgrade: 'Upgrade',
    plans: {
      agent_independant: {
        name: 'Agent Indépendant',
        pitch: 'Pour closer seul, avec un profil vérifié et un CRM propre.',
        cta: 'Choisir Agent',
        features: [
          'Profil vérifié public',
          '10 pitches vendeurs / mois',
          'CRM Kanban',
          'Badge Vérifié'
        ]
      },
      agence_pro: {
        name: 'Agence Pro',
        pitch: 'L’équipe qui veut le pipeline, les contacts et le support prioritaire.',
        cta: 'Choisir Agence Pro',
        features: [
          '5 sièges équipe inclus',
          '40 pitches vendeurs / mois',
          'Déblocage prioritaire des contacts vendeurs',
          'Analytics pipeline',
          'Support WhatsApp prioritaire'
        ]
      },
      agence_elite: {
        name: 'Agence Elite Casa ↔ Dubaï',
        pitch: 'Visibilité marché et leads investisseurs MRE & Dubaï.',
        cta: 'Choisir Elite',
        features: [
          '15 sièges équipe',
          'Pitches vendeurs illimités',
          'Mise en avant sur les pages marché et la carte',
          'Leads investisseurs MRE & Dubaï'
        ]
      },
      promoteur: {
        name: 'Promoteur & Programmes Neufs',
        pitch: 'Stock temps réel et campagnes Maroc / MRE / Dubaï.',
        cta: 'Choisir Promoteur',
        features: [
          'Page programme dédiée',
          'Stock temps réel',
          'Campagnes ciblées Maroc / MRE / Dubaï',
          'Leads qualifiés directs'
        ]
      },
      pack_mise_en_scene: {
        name: 'Pack Mise en Scène Vendeur',
        pitch: 'Présentation éditoriale d’un mandat, en une fois.',
        cta: 'Commander le pack',
        features: ['Shooting et fiche éditoriale', 'Mise en avant catalogue', 'Livraison studio Tivela']
      },
      lead_unlock: {
        name: 'Déblocage Lead Qualifié',
        pitch: 'Un contact vendeur qualifié, à l’unité.',
        cta: 'Débloquer un lead',
        features: ['Lead scoré', 'Contact prioritaire', 'Suivi workspace']
      }
    }
  },
  en: {
    metaTitle: 'Agency, agent and developer pricing — Tivela Immobilier',
    metaDescription:
      'Tivela plans in MAD, AED or EUR: independent agent, Agency Pro, Casa ↔ Dubai Elite, and new developments. Seller staging pack and single qualified leads.',
    eyebrow: 'Tivela monetization',
    title: 'Plans built to close, not to decorate.',
    subtitle:
      'Verified profiles, seller pitches, team seats and investor leads. One average Bouskoura or Anfa commission funds several years of subscription.',
    monthly: 'Monthly',
    annual: 'Annual',
    annualSave: '−20%',
    perMonth: '/mo',
    billedAnnual: 'billed yearly',
    oneShot: 'one-time',
    recommended: 'Recommended',
    currency: 'Currency',
    addonsEyebrow: 'A la carte',
    addonsTitle: 'Seller pack and qualified leads',
    addonsLead: 'Move a mandate faster, or unlock one seller contact without changing plan.',
    roiEyebrow: 'ROI',
    roiTitle: 'One average Bouskoura/Anfa commission covers 8+ years of Agency Pro',
    roiLead: 'Adjust sale price and commission rate. The math uses the discounted annual Agency Pro plan (−20%).',
    roiPrice: 'Estimated sale price',
    roiRate: 'Commission',
    roiResult: 'This commission covers',
    roiYears: 'years of Agency Pro',
    faqEyebrow: 'FAQ',
    faqTitle: 'Frequently asked questions',
    faq: [
      {
        q: 'Are listed prices tax-inclusive?',
        a: 'Amounts are shown exclusive of tax, in MAD by default, converted to AED or EUR at the daily rate. The final invoice is confirmed during onboarding.'
      },
      {
        q: 'Can I change plan during the year?',
        a: 'Yes. An upgrade to Agency Pro, Elite or Developer is prorated. Tivela activates seats and pitch quotas within one business day.'
      },
      {
        q: 'How does payment work?',
        a: 'You send an upgrade intent. Tivela confirms the plan on VIP WhatsApp. Once Stripe or CMI links are connected, the same flow opens online payment.'
      },
      {
        q: 'What is in the Seller Staging Pack?',
        a: 'An editorial shoot, a listing page, and a short catalog feature. It is a one-time 2,900 MAD fee, separate from the agency subscription.'
      }
    ],
    modalTitle: 'Activate this plan',
    modalLead: 'Leave your details. A Tivela closer opens VIP onboarding and, if online payment is configured, the checkout link.',
    name: 'Agent or contact name',
    company: 'Agency or company',
    email: 'Work email',
    phone: 'Phone / WhatsApp',
    submit: 'Confirm intent',
    submitting: 'Sending…',
    close: 'Close',
    successTitle: 'Intent saved',
    successLead: 'Your request is in the sales pipeline. Continue VIP onboarding on WhatsApp.',
    whatsapp: 'Open VIP WhatsApp',
    payNow: 'Pay online',
    error: 'Could not save the intent. Try again or message us on WhatsApp.',
    workspaceUpgrade: 'Upgrade',
    plans: {
      agent_independant: {
        name: 'Independent Agent',
        pitch: 'Close on your own, with a verified profile and a clean CRM.',
        cta: 'Choose Agent',
        features: ['Public verified profile', '10 seller pitches / month', 'Kanban CRM', 'Verified badge']
      },
      agence_pro: {
        name: 'Agency Pro',
        pitch: 'The team that wants pipeline, contacts and priority support.',
        cta: 'Choose Agency Pro',
        features: [
          '5 team seats included',
          '40 seller pitches / month',
          'Priority seller-contact unlock',
          'Pipeline analytics',
          'Priority WhatsApp support'
        ]
      },
      agence_elite: {
        name: 'Casa ↔ Dubai Elite Agency',
        pitch: 'Market visibility plus MRE and Dubai investor leads.',
        cta: 'Choose Elite',
        features: [
          '15 team seats',
          'Unlimited seller pitches',
          'Featured on market pages and the map',
          'MRE & Dubai investor leads'
        ]
      },
      promoteur: {
        name: 'Developer & New Programs',
        pitch: 'Live inventory and Morocco / MRE / Dubai campaigns.',
        cta: 'Choose Developer',
        features: ['Dedicated program page', 'Live inventory', 'Targeted Morocco / MRE / Dubai campaigns', 'Direct qualified leads']
      },
      pack_mise_en_scene: {
        name: 'Seller Staging Pack',
        pitch: 'Editorial presentation of one mandate, once.',
        cta: 'Order the pack',
        features: ['Shoot and editorial listing', 'Catalog feature', 'Tivela studio delivery']
      },
      lead_unlock: {
        name: 'Qualified Lead Unlock',
        pitch: 'One qualified seller contact, billed once.',
        cta: 'Unlock a lead',
        features: ['Scored lead', 'Priority contact', 'Workspace follow-up']
      }
    }
  },
  ar: {
    metaTitle: 'أسعار الوكالات والمستشارين والمطورين — تيڤيلا العقارية',
    metaDescription:
      'باقات تيڤيلا بالدرهم أو الدرهم الإماراتي أو اليورو: وكيل مستقل، وكالة برو، النخبة الدار البيضاء ↔ دبي، والبرامج الجديدة.',
    eyebrow: 'تحقيق الدخل',
    title: 'باقات مصممة للإغلاق، لا للزينة.',
    subtitle:
      'ملفات موثّقة، عروض للبائعين، مقاعد الفريق وعملاء مستثمرون. عمولة متوسطة في بوسكورة أو أنفا تغطي سنوات من الاشتراك.',
    monthly: 'شهري',
    annual: 'سنوي',
    annualSave: '−20%',
    perMonth: '/شهر',
    billedAnnual: 'يُفوتر سنوياً',
    oneShot: 'دفعة واحدة',
    recommended: 'موصى به',
    currency: 'العملة',
    addonsEyebrow: 'حسب الطلب',
    addonsTitle: 'باقة البائع والعملاء المؤهلون',
    addonsLead: 'سرّع التفويض، أو افتح جهة اتصال بائع واحدة دون تغيير الباقة.',
    roiEyebrow: 'العائد',
    roiTitle: 'عمولة متوسطة واحدة في بوسكورة/أنفا تغطي أكثر من 8 سنوات من وكالة برو',
    roiLead: 'عدّل سعر البيع ونسبة العمولة. الحساب يعتمد اشتراك وكالة برو السنوي بعد خصم 20%.',
    roiPrice: 'سعر البيع التقديري',
    roiRate: 'العمولة',
    roiResult: 'هذه العمولة تغطي',
    roiYears: 'سنوات من وكالة برو',
    faqEyebrow: 'الأسئلة',
    faqTitle: 'أسئلة شائعة',
    faq: [
      {
        q: 'هل الأسعار المعروضة تشمل الضريبة؟',
        a: 'المبالغ دون ضريبة، بالدرهم افتراضياً، وتُحوَّل إلى الدرهم الإماراتي أو اليورو حسب سعر اليوم. الفاتورة النهائية تُؤكَّد عند التفعيل.'
      },
      {
        q: 'هل يمكن تغيير الباقة خلال السنة؟',
        a: 'نعم. الترقية إلى برو أو النخبة أو المطور تُحتسب بالتناسب. تفعّل تيڤيلا المقاعد وحصص العروض خلال يوم عمل.'
      },
      {
        q: 'كيف يتم الدفع؟',
        a: 'ترسل نية الترقية. تؤكد تيڤيلا الباقة عبر واتساب VIP. عند ربط روابط Stripe أو CMI يفتح المسار نفسه الدفع الإلكتروني.'
      },
      {
        q: 'ماذا تتضمن باقة عرض البائع؟',
        a: 'تصوير تحريري وصفحة عرض وإبراز قصير في الكتالوج. دفعة واحدة بقيمة 2 900 درهم، مستقلة عن اشتراك الوكالة.'
      }
    ],
    modalTitle: 'تفعيل هذه الباقة',
    modalLead: 'اترك بياناتك. يفتح فريق تيڤيلا تفعيل VIP، ورابط الدفع إذا كان مُعداً.',
    name: 'اسم الوكيل أو جهة الاتصال',
    company: 'الوكالة أو الشركة',
    email: 'البريد المهني',
    phone: 'الهاتف / واتساب',
    submit: 'تأكيد النية',
    submitting: 'جارٍ الإرسال…',
    close: 'إغلاق',
    successTitle: 'تم تسجيل النية',
    successLead: 'طلبك في مسار المبيعات. تابع تفعيل VIP عبر واتساب.',
    whatsapp: 'فتح واتساب VIP',
    payNow: 'الدفع الإلكتروني',
    error: 'تعذر تسجيل النية. أعد المحاولة أو راسلنا عبر واتساب.',
    workspaceUpgrade: 'ترقية',
    plans: {
      agent_independant: {
        name: 'وكيل مستقل',
        pitch: 'أغلق وحدك، بملف موثّق ونظام CRM واضح.',
        cta: 'اختيار الوكيل',
        features: ['ملف عام موثّق', '10 عروض بائعين / شهر', 'CRM كانبان', 'شارة موثّق']
      },
      agence_pro: {
        name: 'وكالة برو',
        pitch: 'للفريق الذي يريد المسار وجهات الاتصال والدعم ذا الأولوية.',
        cta: 'اختيار وكالة برو',
        features: [
          '5 مقاعد فريق مشمولة',
          '40 عرض بائع / شهر',
          'فتح أولوية لجهات اتصال البائعين',
          'تحليلات المسار',
          'دعم واتساب ذو أولوية'
        ]
      },
      agence_elite: {
        name: 'وكالة النخبة الدار البيضاء ↔ دبي',
        pitch: 'ظهور في السوق وعملاء مستثمرون من مغاربة العالم ودبي.',
        cta: 'اختيار النخبة',
        features: [
          '15 مقعداً',
          'عروض بائعين بلا حدود',
          'إبراز على صفحات السوق والخريطة',
          'عملاء مستثمرون مغاربة العالم ودبي'
        ]
      },
      promoteur: {
        name: 'مطوّر وبرامج جديدة',
        pitch: 'مخزون لحظي وحملات المغرب / مغاربة العالم / دبي.',
        cta: 'اختيار المطوّر',
        features: ['صفحة برنامج مخصصة', 'مخزون لحظي', 'حملات موجّهة', 'عملاء مؤهلون مباشرون']
      },
      pack_mise_en_scene: {
        name: 'باقة عرض البائع',
        pitch: 'تقديم تحريري لتفويض واحد، مرة واحدة.',
        cta: 'طلب الباقة',
        features: ['تصوير وبطاقة تحريرية', 'إبراز في الكتالوج', 'تسليم استوديو تيڤيلا']
      },
      lead_unlock: {
        name: 'فتح عميل مؤهل',
        pitch: 'جهة اتصال بائع مؤهلة، بالوحدة.',
        cta: 'فتح عميل',
        features: ['عميل مُقيَّم', 'تواصل ذو أولوية', 'متابعة في مساحة العمل']
      }
    }
  }
};
