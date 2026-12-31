/* ------------------------------------------------------------------ */
/* Onboarding par rôle — la première minute après l'inscription.       */
/* Chaque compte voit 5 étapes réelles, dans l'ordre, avec sa cible.   */
/* Les clés sont stables (stockées en base) ; les libellés FR/EN/AR    */
/* vivent ici, source unique pour tous les futurs écrans.              */
/* Zéro invention : une étape propose une action réelle du produit.    */
/* ------------------------------------------------------------------ */

export type OnboardingRole = 'buyer' | 'seller' | 'agent' | 'agency_owner' | 'developer';
export type OnboardingLocale = 'fr' | 'en' | 'ar';

export interface OnboardingStep {
  key: string;
  target: string;
  label: Record<OnboardingLocale, string>;
  hint: Record<OnboardingLocale, string>;
}

const STEPS: Record<OnboardingRole, OnboardingStep[]> = {
  buyer: [
    {
      key: 'explore_market',
      target: '/marche',
      label: { fr: 'Regardez les prix de vos quartiers', en: 'Look at your neighbourhoods prices', ar: 'اطّلع على أسعار أحيائك' },
      hint: { fr: 'Médianes au m² mises à jour chaque mois.', en: 'Per-sqm medians updated monthly.', ar: 'وسيطات للمتر المربع تُحدَّث شهريًا.' }
    },
    {
      key: 'activate_alert',
      target: '/workspace/acheteur',
      label: { fr: 'Créez votre première alerte', en: 'Create your first alert', ar: 'أنشئ تنبيهك الأول' },
      hint: { fr: 'Vous serez prévenu avant tout le monde dès qu’un bien correspond.', en: 'You will be notified first when a home matches.', ar: 'ستُخبَر أولًا فور توفر عقار مطابق.' }
    },
    {
      key: 'save_favorite',
      target: '/collection',
      label: { fr: 'Gardez un bien en favori', en: 'Save a home as favourite', ar: 'احفظ عقارًا في المفضلة' },
      hint: { fr: 'Vos favoris alimentent vos recommandations.', en: 'Your favourites feed your recommendations.', ar: 'مفضلاتك تغذي توصياتك.' }
    },
    {
      key: 'finance_plan',
      target: '/simulateur?tab=credit',
      label: { fr: 'Préparez votre financement', en: 'Prepare your financing', ar: 'جهّز تمويلك' },
      hint: { fr: 'Mensualité, apport, frais : chiffres indicatifs immédiats.', en: 'Monthly payment, down payment, fees: instant indicative figures.', ar: 'القسط والدفعة الأولى والرسوم: أرقام استرشادية فورية.' }
    },
    {
      key: 'first_visit',
      target: '/workspace/acheteur',
      label: { fr: 'Demandez une visite ou un rappel', en: 'Request a visit or a callback', ar: 'اطلب زيارة أو اتصالًا' },
      hint: { fr: 'Un conseiller vous répond sous 24 h ouvrées.', en: 'An advisor replies within 24 business hours.', ar: 'يجيبك مستشار خلال 24 ساعة عمل.' }
    }
  ],
  seller: [
    {
      key: 'estimate_price',
      target: '/estimation',
      label: { fr: 'Estimez votre bien', en: 'Estimate your home', ar: 'قدّر عقارك' },
      hint: { fr: 'Fourchette honnête à partir des médianes de votre quartier.', en: 'An honest range from your neighbourhood medians.', ar: 'نطاق صادق انطلاقًا من وسطات حيّك.' }
    },
    {
      key: 'publish_listing',
      target: '/workspace/proprietaire',
      label: { fr: 'Publiez votre annonce', en: 'Publish your listing', ar: 'انشر إعلانك' },
      hint: { fr: 'Photos, description : l’IA vous aide à rédiger.', en: 'Photos, description: AI helps you write.', ar: 'الصور والوصف: الذكاء الاصطناعي يساعدك.' }
    },
    {
      key: 'submit_review',
      target: '/workspace/proprietaire',
      label: { fr: 'Soumettez à la vérification', en: 'Submit for review', ar: 'أرسل للمراجعة' },
      hint: { fr: 'Chaque annonce est vérifiée avant mise en ligne.', en: 'Every listing is verified before going live.', ar: 'يُراجَع كل إعلان قبل نشره.' }
    },
    {
      key: 'first_pitch',
      target: '/workspace/proprietaire',
      label: { fr: 'Comparez les propositions des agents', en: 'Compare agent proposals', ar: 'قارن عروض الوكلاء' },
      hint: { fr: 'Commission, plan marketing, exclusivité : vous choisissez.', en: 'Commission, marketing plan, exclusivity: you choose.', ar: 'العمولة وخطة التسويق والحصرية: أنت تختار.' }
    },
    {
      key: 'track_sale',
      target: '/workspace/proprietaire',
      label: { fr: 'Suivez votre vente jusqu’à la signature', en: 'Track your sale to signature', ar: 'تابع بيعك حتى التوقيع' },
      hint: { fr: 'Estimation → visites → offre → notaire, étape par étape.', en: 'Estimate → visits → offer → notary, step by step.', ar: 'التقييم ← الزيارات ← العرض ← الموثق، خطوة بخطوة.' }
    }
  ],
  agent: [
    {
      key: 'complete_profile',
      target: '/workspace/agent',
      label: { fr: 'Complétez votre profil', en: 'Complete your profile', ar: 'أكمل ملفك الشخصي' },
      hint: { fr: 'Les acheteurs font plus confiance à un profil complet.', en: 'Buyers trust a complete profile more.', ar: 'المشترون يثقون أكثر بالملف الكامل.' }
    },
    {
      key: 'publish_listing',
      target: '/workspace/agent',
      label: { fr: 'Publiez votre première annonce', en: 'Publish your first listing', ar: 'انشر إعلانك الأول' },
      hint: { fr: 'La rédaction IA FR/EN/AR accélère tout.', en: 'FR/EN/AR AI copy speeds everything up.', ar: 'الصياغة بالذكاء الاصطناعي بالفرنسية والإنجليزية والعربية تُسرّع كل شيء.' }
    },
    {
      key: 'open_slots',
      target: '/workspace/agent',
      label: { fr: 'Publiez vos créneaux de visite', en: 'Publish your visit slots', ar: 'انشر مواعيد زياراتك' },
      hint: { fr: 'Les acheteurs réservent directement en ligne.', en: 'Buyers book directly online.', ar: 'يحجز المشترون مباشرة عبر الإنترنت.' }
    },
    {
      key: 'first_response',
      target: '/workspace/agent',
      label: { fr: 'Répondez à votre premier lead', en: 'Reply to your first lead', ar: 'رُد على أول عميل محتمل' },
      hint: { fr: 'Répondre vite double la conversion.', en: 'Fast replies double conversion.', ar: 'الرد السريع يضاعف التحويل.' }
    },
    {
      key: 'first_pitch',
      target: '/workspace/agent',
      label: { fr: 'Pitchez votre premier mandat', en: 'Pitch your first mandate', ar: 'قدّم أول عرض وكالة' },
      hint: { fr: 'Les mandats ouverts sont visibles dans votre radar.', en: 'Open mandates are visible in your radar.', ar: 'عقود الوكالة المتاحة تظهر في رادارك.' }
    }
  ],
  agency_owner: [
    {
      key: 'agency_profile',
      target: '/workspace/agence',
      label: { fr: 'Mettez en ligne votre page d’agence', en: 'Put your agency page online', ar: 'انشر صفحة وكالتك' },
      hint: { fr: 'Logo, équipe, zone : votre vitrine Tivela.', en: 'Logo, team, area: your Tivela storefront.', ar: 'الشعار والفريق والمنطقة: واجهتك على تيفيلا.' }
    },
    {
      key: 'invite_agent',
      target: '/workspace/agence',
      label: { fr: 'Invitez votre premier agent', en: 'Invite your first agent', ar: 'ادعُ وكيلك الأول' },
      hint: { fr: 'Chaque siège reçoit ses leads et son espace.', en: 'Each seat receives its leads and workspace.', ar: 'كل مقعد يتلقى عملاءه ومساحته.' }
    },
    {
      key: 'publish_listings',
      target: '/workspace/agence',
      label: { fr: 'Publiez vos premières annonces', en: 'Publish your first listings', ar: 'انشر إعلاناتك الأولى' },
      hint: { fr: 'Une par une, en CSV, ou depuis une brochure.', en: 'One by one, via CSV, or from a brochure.', ar: 'واحدًا واحدًا، أو عبر CSV، أو من كتيّب.' }
    },
    {
      key: 'first_response',
      target: '/workspace/agence',
      label: { fr: 'Répondez à votre premier lead', en: 'Reply to your first lead', ar: 'رُد على أول عميل محتمل' },
      hint: { fr: 'Le SLA d’équipe se mesure dès le premier contact.', en: 'Team SLA counts from the very first contact.', ar: 'يُقاس مؤشر استجابة الفريق من أول اتصال.' }
    },
    {
      key: 'check_kpis',
      target: '/workspace/agence',
      label: { fr: 'Consultez vos indicateurs d’équipe', en: 'Check your team KPIs', ar: 'اطّلع على مؤشرات فريقك' },
      hint: { fr: 'Pipeline, réponse médiane, mandats gagnés.', en: 'Pipeline, median reply time, won mandates.', ar: 'خط العمل ووسيط زمن الرد والاستلامات المُكسَبة.' }
    }
  ],
  developer: [
    {
      key: 'create_programme',
      target: '/workspace/promoteur',
      label: { fr: 'Créez votre programme', en: 'Create your programme', ar: 'أنشئ مشروعك' },
      hint: { fr: 'Nom, ville, livraison : deux minutes.', en: 'Name, city, delivery: two minutes.', ar: 'الاسم والمدينة والتسليم: دقيقتان.' }
    },
    {
      key: 'import_brochure',
      target: '/workspace/promoteur',
      label: { fr: 'Importez votre brochure', en: 'Import your brochure', ar: 'استورد كتيّبك' },
      hint: { fr: 'Le catalogue IA extrait lots, plans et prix du PDF.', en: 'The AI catalogue extracts units, plans and prices from the PDF.', ar: 'يستخرج الكتالوج الذكي الوحدات والمخططات والأسعار من ملف PDF.' }
    },
    {
      key: 'enrich_immersive',
      target: '/workspace/promoteur',
      label: { fr: 'Enrichissez la page immersive', en: 'Enrich the immersive page', ar: 'أثرِ صفحة التجربة الغامرة' },
      hint: { fr: 'Plans d’étage, médias, avancement chantier.', en: 'Floor plans, media, construction progress.', ar: 'مخططات الطوابق والوسائط وتقدم الأشغال.' }
    },
    {
      key: 'update_units',
      target: '/workspace/promoteur',
      label: { fr: 'Tenez la grille des lots à jour', en: 'Keep the unit grid up to date', ar: 'حدّث شبكة الوحدات' },
      hint: { fr: 'Disponible, option, réservé : toujours exact en ligne.', en: 'Available, option, reserved: always accurate online.', ar: 'متاح، خيار، محجوز: دائمًا دقيق عبر الإنترنت.' }
    },
    {
      key: 'follow_buyers',
      target: '/workspace/promoteur',
      label: { fr: 'Suivez vos acquéreurs', en: 'Track your buyers', ar: 'تابع مشترينك' },
      hint: { fr: 'Chaque demande d’information arrive scorée.', en: 'Every enquiry arrives scored.', ar: 'كل استفسار يصل مع تقييم.' }
    }
  ]
};

export const ONBOARDING_ROLES: OnboardingRole[] = ['buyer', 'seller', 'agent', 'agency_owner', 'developer'];

/** Étapes d'onboarding d'un rôle (ordre fixe). Vide pour les rôles hors marché. */
export function onboardingStepsForRole(role: string | null | undefined): OnboardingStep[] {
  return STEPS[role as OnboardingRole] ?? [];
}

/** La clé appartient-elle aux étapes du rôle ? (validation API) */
export function isOnboardingStep(role: string | null | undefined, key: string): boolean {
  return onboardingStepsForRole(role).some((step) => step.key === key);
}

/** Prochaine étape à faire (null si terminé). */
export function nextOnboardingStep(role: string | null | undefined, completed: string[]): OnboardingStep | null {
  const done = new Set(completed);
  return onboardingStepsForRole(role).find((step) => !done.has(step.key)) ?? null;
}

/** Progression 0–100, arrondie, sur les étapes du rôle. */
export function onboardingProgressPct(role: string | null | undefined, completed: string[]): number {
  const steps = onboardingStepsForRole(role);
  if (steps.length === 0) return 0;
  const done = new Set(completed);
  const count = steps.filter((step) => done.has(step.key)).length;
  return Math.round((count / steps.length) * 100);
}

/** Nettoie les clés inconnues/glissées en base (défense en profondeur API). */
export function sanitizeCompletedSteps(role: string | null | undefined, completed: unknown): string[] {
  if (!Array.isArray(completed)) return [];
  const valid = new Set(onboardingStepsForRole(role).map((step) => step.key));
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of completed) {
    if (typeof item !== 'string' || !valid.has(item) || seen.has(item)) continue;
    seen.add(item);
    out.push(item);
  }
  return out;
}
