import type { AssistantLocale } from '../language';

/* ------------------------------------------------------------------ */
/* Libellés des cartes de l'assistant (FR / EN / AR).                  */
/* Une seule source de vérité pour toute l'interface générée.          */
/* ------------------------------------------------------------------ */

export interface AssistantUICopy {
  searching: string;
  toolFailed: string;
  seeListing: string;
  seeProgramme: string;
  seeOnMap: string;
  resultsCount: (count: number) => string;
  listings: {
    title: string;
    empty: string;
    emptyHint: string;
    createAlert: string;
    beCalled: string;
    surface: string;
    bedrooms: string;
    yieldLabel: string;
    from: string;
    delivery: string;
    unitsLeft: string;
  };
  market: {
    title: string;
    zoneLabel: string;
    median: string;
    range: string;
    grossYield: string;
    samples: (count: number) => string;
    pricePerSqm: (price: string, zoneMedian: string) => string;
    empty: string;
    disclaimer: string;
    confidence: { high: string; medium: string; low: string };
  };
  financing: {
    title: string;
    price: string;
    downPayment: string;
    years: string;
    rate: string;
    monthly: string;
    fees: string;
    totalCredit: string;
    totalCost: string;
    indicative: string;
    update: string;
    updated: string;
    marketMA: string;
    marketAE: string;
  };
  eligibility: {
    title: string;
    capacity: string;
    goldenVisa: string;
    visaEligible: string;
    visaGap: string;
    visaNote: string;
    debtRatio: string;
    indicative: string;
  };
  visits: {
    title: string;
    empty: string;
    emptyHint: string;
    pick: string;
    yourName: string;
    emailOrPhone: string;
    confirm: string;
    confirmed: (when: string) => string;
    confirmedHint: string;
    slotTaken: string;
    tryAgain: string;
    back: string;
    timezone: string;
  };
  lead: {
    title: string;
    hint: string;
    yourName: string;
    emailOrWhatsapp: string;
    message: string;
    messagePlaceholder: string;
    submit: string;
    privacy: string;
    confirmed: string;
    confirmedHint: string;
    whatsappCta: string;
  };
  quiz: {
    title: string;
    progress: (current: number, total: number) => string;
    why: string;
    multiHint: string;
    budgetHint: string;
    placeholder: string;
    next: string;
    back: string;
    skip: string;
    finish: string;
    done: string;
    doneHint: string;
    budgetUnit: string;
    numberInvalid: string;
  };
  guide: {
    title: string;
    go: string;
    hint: string;
  };
  compare: {
    title: string;
    price: string;
    pricePerSqm: string;
    surface: string;
    bedrooms: string;
    yieldLabel: string;
    delivery: string;
    city: string;
  };
  alert: {
    title: string;
    criteria: string;
    email: string;
    create: string;
    created: string;
    createdHint: string;
    signInFirst: string;
    signIn: string;
  };
}

const FR: AssistantUICopy = {
  searching: 'Recherche en cours…',
  toolFailed: 'Cette information n’a pas pu être récupérée. Réessayez dans un instant.',
  seeListing: 'Voir le bien',
  seeProgramme: 'Voir le programme',
  seeOnMap: 'Voir sur la carte',
  resultsCount: (count) => `${count} résultat${count > 1 ? 's' : ''}`,
  listings: {
    title: 'Biens correspondants',
    empty: 'Aucun bien publié ne correspond à ces critères pour l’instant.',
    emptyHint: 'Le catalogue s’enrichit chaque semaine — créez une alerte et vous serez prévenu en premier.',
    createAlert: 'Créer une alerte',
    beCalled: 'Être rappelé',
    surface: 'Surface',
    bedrooms: 'Chambres',
    yieldLabel: 'Rendement brut',
    from: 'À partir de',
    delivery: 'Livraison',
    unitsLeft: 'Lots disponibles'
  },
  market: {
    title: 'Prix du marché',
    zoneLabel: 'Quartier',
    median: 'Médiane au m²',
    range: 'Fourchette',
    grossYield: 'Rendement brut',
    samples: (count) => `${count} échantillon${count > 1 ? 's' : ''}`,
    pricePerSqm: (price, zoneMedian) => `${price} /m² · médiane quartier ${zoneMedian} /m²`,
    empty: 'Aucune estimation publiée pour cette recherche. La page Marché liste les quartiers couverts.',
    disclaimer: 'Estimations Tivela au m², mises à jour chaque mois. Ce ne sont pas des annonces.',
    confidence: { high: 'Confiance élevée', medium: 'Confiance moyenne', low: 'Données limitées' }
  },
  financing: {
    title: 'Financement',
    price: 'Prix du bien',
    downPayment: 'Apport',
    years: 'Durée (années)',
    rate: 'Taux annuel',
    monthly: 'Mensualité',
    fees: 'Frais d’acquisition',
    totalCredit: 'Coût total du crédit',
    totalCost: 'Coût total opération',
    indicative: 'Chiffres indicatifs, non contractuels.',
    update: 'Recalculer',
    updated: 'Mis à jour',
    marketMA: 'Maroc (MAD)',
    marketAE: 'Émirats (AED)'
  },
  eligibility: {
    title: 'Éligibilité',
    capacity: 'Capacité d’emprunt estimée',
    goldenVisa: 'Golden Visa Dubaï',
    visaEligible: 'Seuil atteint — dossier potentiellement éligible',
    visaGap: 'Il vous manque encore environ {gap} AED pour atteindre le seuil',
    visaNote: 'Seuil réglementaire de 2 000 000 AED. Décision finale par les autorités.',
    debtRatio: 'Taux d’endettement maximum appliqué',
    indicative: 'Estimation indicative.'
  },
  visits: {
    title: 'Créneaux de visite',
    empty: 'Aucun créneau publié pour l’instant.',
    emptyHint: 'Laissez vos coordonnées : l’agent vous proposera un horaire.',
    pick: 'Choisissez un créneau',
    yourName: 'Votre nom',
    emailOrPhone: 'Email ou téléphone',
    confirm: 'Confirmer la visite',
    confirmed: (when) => `Visite confirmée — ${when}`,
    confirmedHint: 'Un email de confirmation vous a été envoyé.',
    slotTaken: 'Ce créneau vient d’être pris. Choisissez-en un autre.',
    tryAgain: 'Réessayer',
    back: 'Retour',
    timezone: 'Heure locale'
  },
  lead: {
    title: 'Être recontacté',
    hint: 'Un conseiller Tivela vous répond sous 24 h ouvrées.',
    yourName: 'Votre nom',
    emailOrWhatsapp: 'Email ou WhatsApp',
    message: 'Message (facultatif)',
    messagePlaceholder: 'Précisez votre projet en une phrase…',
    submit: 'Envoyer',
    privacy: 'Vos coordonnées servent uniquement à vous répondre. Aucune revente.',
    confirmed: 'C’est noté, merci !',
    confirmedHint: 'Votre demande est entre les mains d’un conseiller.',
    whatsappCta: 'Discuter sur WhatsApp'
  },
  quiz: {
    title: 'Votre projet en quelques questions',
    progress: (current, total) => `Question ${current} / ${total}`,
    why: 'Pourquoi cette question ?',
    multiHint: 'Plusieurs réponses possibles',
    budgetHint: 'Montant approximatif',
    placeholder: 'Votre réponse…',
    next: 'Continuer',
    back: 'Retour',
    skip: 'Passer',
    finish: 'Voir mes résultats',
    done: 'Merci !',
    doneHint: 'Je cherche ce qui vous correspond…',
    budgetUnit: 'MAD',
    numberInvalid: 'Entrez un nombre valide'
  },
  guide: {
    title: 'Je vous emmène',
    go: 'Ouvrir',
    hint: 'La page s’ouvre avec vos critères déjà remplis.'
  },
  compare: {
    title: 'Comparaison',
    price: 'Prix',
    pricePerSqm: 'Prix / m²',
    surface: 'Surface',
    bedrooms: 'Chambres',
    yieldLabel: 'Rendement',
    delivery: 'Livraison',
    city: 'Ville'
  },
  alert: {
    title: 'Alerte recherche',
    criteria: 'Critères',
    email: 'Email',
    create: 'Activer l’alerte',
    created: 'Alerte activée',
    createdHint: 'Vous serez prévenu dès qu’un bien correspondant est publié.',
    signInFirst: 'Connectez-vous pour activer l’alerte — vos critères seront conservés.',
    signIn: 'Se connecter'
  }
};

const EN: AssistantUICopy = {
  searching: 'Searching…',
  toolFailed: 'This information could not be retrieved. Please try again shortly.',
  seeListing: 'View property',
  seeProgramme: 'View development',
  seeOnMap: 'See on the map',
  resultsCount: (count) => `${count} result${count > 1 ? 's' : ''}`,
  listings: {
    title: 'Matching homes',
    empty: 'No published property matches these criteria yet.',
    emptyHint: 'New homes are listed every week — create an alert and be the first to know.',
    createAlert: 'Create an alert',
    beCalled: 'Request a callback',
    surface: 'Size',
    bedrooms: 'Bedrooms',
    yieldLabel: 'Gross yield',
    from: 'From',
    delivery: 'Delivery',
    unitsLeft: 'Units left'
  },
  market: {
    title: 'Market prices',
    zoneLabel: 'Neighbourhood',
    median: 'Median per sqm',
    range: 'Range',
    grossYield: 'Gross yield',
    samples: (count) => `${count} sample${count > 1 ? 's' : ''}`,
    pricePerSqm: (price, zoneMedian) => `${price} /m² · neighbourhood median ${zoneMedian} /m²`,
    empty: 'No published estimate for this search yet. The Market page lists covered neighbourhoods.',
    disclaimer: 'Tivela per-sqm estimates, updated monthly. Not listings.',
    confidence: { high: 'High confidence', medium: 'Medium confidence', low: 'Limited data' }
  },
  financing: {
    title: 'Financing',
    price: 'Property price',
    downPayment: 'Down payment',
    years: 'Term (years)',
    rate: 'Annual rate',
    monthly: 'Monthly payment',
    fees: 'Acquisition fees',
    totalCredit: 'Total credit cost',
    totalCost: 'Total operation cost',
    indicative: 'Indicative figures only.',
    update: 'Recalculate',
    updated: 'Updated',
    marketMA: 'Morocco (MAD)',
    marketAE: 'Emirates (AED)'
  },
  eligibility: {
    title: 'Eligibility',
    capacity: 'Estimated borrowing capacity',
    goldenVisa: 'Dubai Golden Visa',
    visaEligible: 'Threshold reached — potentially eligible',
    visaGap: 'About {gap} AED still needed to reach the threshold',
    visaNote: 'AED 2,000,000 regulatory threshold. Final decision by the authorities.',
    debtRatio: 'Maximum debt ratio applied',
    indicative: 'Indicative estimate.'
  },
  visits: {
    title: 'Visit slots',
    empty: 'No published slots for now.',
    emptyHint: 'Leave your contact details and the agent will propose a time.',
    pick: 'Pick a slot',
    yourName: 'Your name',
    emailOrPhone: 'Email or phone',
    confirm: 'Confirm the visit',
    confirmed: (when) => `Visit confirmed — ${when}`,
    confirmedHint: 'A confirmation email has been sent to you.',
    slotTaken: 'This slot was just taken. Please pick another one.',
    tryAgain: 'Try again',
    back: 'Back',
    timezone: 'Local time'
  },
  lead: {
    title: 'Request a callback',
    hint: 'A Tivela advisor replies within 24 business hours.',
    yourName: 'Your name',
    emailOrWhatsapp: 'Email or WhatsApp',
    message: 'Message (optional)',
    messagePlaceholder: 'Describe your project in one sentence…',
    submit: 'Send',
    privacy: 'Your details are only used to reply to you. Never resold.',
    confirmed: 'Noted, thank you!',
    confirmedHint: 'Your request is now with an advisor.',
    whatsappCta: 'Chat on WhatsApp'
  },
  quiz: {
    title: 'Your project in a few questions',
    progress: (current, total) => `Question ${current} / ${total}`,
    why: 'Why this question?',
    multiHint: 'Multiple answers allowed',
    budgetHint: 'Approximate amount',
    placeholder: 'Your answer…',
    next: 'Continue',
    back: 'Back',
    skip: 'Skip',
    finish: 'See my results',
    done: 'Thank you!',
    doneHint: 'Let me find what fits you…',
    budgetUnit: 'MAD',
    numberInvalid: 'Enter a valid number'
  },
  guide: {
    title: 'Let me take you there',
    go: 'Open',
    hint: 'The page opens with your criteria pre-filled.'
  },
  compare: {
    title: 'Comparison',
    price: 'Price',
    pricePerSqm: 'Price / sqm',
    surface: 'Size',
    bedrooms: 'Bedrooms',
    yieldLabel: 'Yield',
    delivery: 'Delivery',
    city: 'City'
  },
  alert: {
    title: 'Search alert',
    criteria: 'Criteria',
    email: 'Email',
    create: 'Activate alert',
    created: 'Alert activated',
    createdHint: 'You will be notified as soon as a matching home is listed.',
    signInFirst: 'Sign in to activate the alert — your criteria will be kept.',
    signIn: 'Sign in'
  }
};

const AR: AssistantUICopy = {
  searching: 'جارٍ البحث…',
  toolFailed: 'تعذّر جلب هذه المعلومة. حاول مرة أخرى بعد قليل.',
  seeListing: 'عرض العقار',
  seeProgramme: 'عرض المشروع',
  seeOnMap: 'عرض على الخريطة',
  resultsCount: (count) => `${count} نتيجة`,
  listings: {
    title: 'عقارات مطابقة',
    empty: 'لا يوجد عقار منشور يطابق هذه المعايير حاليًا.',
    emptyHint: 'يتم إدراج عقارات جديدة كل أسبوع — أنشئ تنبيهًا لتكون أول من يعلم.',
    createAlert: 'إنشاء تنبيه',
    beCalled: 'اطلب اتصالًا',
    surface: 'المساحة',
    bedrooms: 'غرف النوم',
    yieldLabel: 'العائد الإجمالي',
    from: 'ابتداءً من',
    delivery: 'التسليم',
    unitsLeft: 'وحدات متاحة'
  },
  market: {
    title: 'أسعار السوق',
    zoneLabel: 'الحي',
    median: 'الوسيط للمتر المربع',
    range: 'النطاق',
    grossYield: 'العائد الإجمالي',
    samples: (count) => `${count} عينة`,
    pricePerSqm: (price, zoneMedian) => `${price} /م² · وسيط الحي ${zoneMedian} /م²`,
    empty: 'لا تقدير منشور لهذا البحث بعد. صفحة السوق تعرض الأحياء المشمولة.',
    disclaimer: 'تقديرات تيفيلا للمتر المربع، تُحدَّث شهريًا. ليست إعلانات.',
    confidence: { high: 'ثقة عالية', medium: 'ثقة متوسطة', low: 'بيانات محدودة' }
  },
  financing: {
    title: 'التمويل',
    price: 'ثمن العقار',
    downPayment: 'الدفعة الأولى',
    years: 'المدة (سنوات)',
    rate: 'النسبة السنوية',
    monthly: 'القسط الشهري',
    fees: 'رسوم الشراء',
    totalCredit: 'التكلفة الإجمالية للقرض',
    totalCost: 'التكلفة الإجمالية للعملية',
    indicative: 'أرقام استرشادية غير تعاقدية.',
    update: 'إعادة الحساب',
    updated: 'تم التحديث',
    marketMA: 'المغرب (درهم)',
    marketAE: 'الإمارات (درهم إماراتي)'
  },
  eligibility: {
    title: 'الأهلية',
    capacity: 'القدرة الاستلافية المقدَّرة',
    goldenVisa: 'الإقامة الذهبية لدبي',
    visaEligible: 'تم بلوغ الحد — ملف مؤهل على الأرجح',
    visaGap: 'ينقصك حوالي {gap} درهم إماراتي لبلوغ الحد',
    visaNote: 'الحد التنظيمي 2,000,000 درهم إماراتي. القرار النهائي للسلطات.',
    debtRatio: 'نسبة المديونية القصوى المطبَّقة',
    indicative: 'تقدير استرشادي.'
  },
  visits: {
    title: 'مواعيد الزيارة',
    empty: 'لا توجد مواعيد منشورة حاليًا.',
    emptyHint: 'اترك بياناتك وسيتواصل معك المستشار لتحديد موعد.',
    pick: 'اختر موعدًا',
    yourName: 'الاسم',
    emailOrPhone: 'البريد الإلكتروني أو الهاتف',
    confirm: 'تأكيد الزيارة',
    confirmed: (when) => `تم تأكيد الزيارة — ${when}`,
    confirmedHint: 'تم إرسال بريد تأكيد إليك.',
    slotTaken: 'حجز هذا الموعد للتو. اختر موعدًا آخر.',
    tryAgain: 'إعادة المحاولة',
    back: 'رجوع',
    timezone: 'التوقيت المحلي'
  },
  lead: {
    title: 'طلب اتصال',
    hint: 'يجيبك مستشار تيفيلا خلال 24 ساعة عمل.',
    yourName: 'الاسم',
    emailOrWhatsapp: 'البريد الإلكتروني أو واتساب',
    message: 'رسالة (اختياري)',
    messagePlaceholder: 'صف مشروعك في جملة واحدة…',
    submit: 'إرسال',
    privacy: 'تُستخدم بياناتك فقط للرد عليك. لا تُباع لأي جهة.',
    confirmed: 'تم، شكرًا لك!',
    confirmedHint: 'طلبك الآن بين يدي مستشار.',
    whatsappCta: 'المحادثة على واتساب'
  },
  quiz: {
    title: 'مشروعك في بضعة أسئلة',
    progress: (current, total) => `السؤال ${current} / ${total}`,
    why: 'لماذا هذا السؤال؟',
    multiHint: 'يمكن اختيار أكثر من جواب',
    budgetHint: 'مبلغ تقريبي',
    placeholder: 'جوابك…',
    next: 'متابعة',
    back: 'رجوع',
    skip: 'تخطٍّ',
    finish: 'عرض النتائج',
    done: 'شكرًا لك!',
    doneHint: 'أبحث الآن عما يناسبك…',
    budgetUnit: 'درهم',
    numberInvalid: 'أدخل رقمًا صحيحًا'
  },
  guide: {
    title: 'سآخذك إلى هناك',
    go: 'فتح',
    hint: 'تُفتح الصفحة ومعاييرك معبَّأة مسبقًا.'
  },
  compare: {
    title: 'مقارنة',
    price: 'الثمن',
    pricePerSqm: 'الثمن / م²',
    surface: 'المساحة',
    bedrooms: 'غرف النوم',
    yieldLabel: 'العائد',
    delivery: 'التسليم',
    city: 'المدينة'
  },
  alert: {
    title: 'تنبيه بحث',
    criteria: 'المعايير',
    email: 'البريد الإلكتروني',
    create: 'تنشيط التنبيه',
    created: 'تم تنشيط التنبيه',
    createdHint: 'ستصلك إشعارات فور نشر عقار مطابق.',
    signInFirst: 'سجّل الدخول لتنشيط التنبيه — ستُحفظ معاييرك.',
    signIn: 'تسجيل الدخول'
  }
};

export function assistantUICopy(locale: AssistantLocale): AssistantUICopy {
  return locale === 'ar' ? AR : locale === 'en' ? EN : FR;
}
