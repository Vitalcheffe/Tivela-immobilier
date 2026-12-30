import type { AuthRole } from './roles';

export type AuthLocale = 'fr' | 'en' | 'ar';

export interface RoleCopy {
  title: string;
  value: string;
}

export interface AuthCopy {
  back: string;
  localeLabel: string;
  visualAlt: string;
  trust: string;
  live: string;
  loginEyebrow: string;
  loginBefore: string;
  loginAccent: string;
  loginAfter: string;
  loginLead: string;
  signupEyebrow: string;
  signupBefore: string;
  signupAccent: string;
  signupAfter: string;
  signupLead: string;
  accountBefore: string;
  accountAccent: string;
  accountAfter: string;
  accountLead: string;
  email: string;
  password: string;
  fullName: string;
  city: string;
  cityPlaceholder: string;
  agency: string;
  agencyPlaceholder: string;
  company: string;
  companyPlaceholder: string;
  showPassword: string;
  hidePassword: string;
  submitLogin: string;
  submitSignup: string;
  continue: string;
  backStep: string;
  magicLink: string;
  magicLinkLead: string;
  sendMagic: string;
  usePassword: string;
  noAccount: string;
  createAccount: string;
  hasAccount: string;
  signIn: string;
  demoBanner: string;
  demoLogin: string;
  demoSignup: string;
  confirmEmail: string;
  magicSent: string;
  loginSuccess: string;
  signupSuccess: string;
  required: string;
  invalidEmail: string;
  passwordShort: string;
  chooseRole: string;
  stepRole: string;
  stepAccount: string;
  roles: Record<AuthRole, RoleCopy>;
  cities: { value: string; label: string }[];
  errors: {
    invalidCredentials: string;
    emailNotConfirmed: string;
    alreadyRegistered: string;
    rateLimit: string;
    generic: string;
    magicUnavailable: string;
  };
}

const CITIES_FR = [
  { value: 'casablanca', label: 'Casablanca' },
  { value: 'marrakech', label: 'Marrakech' },
  { value: 'rabat', label: 'Rabat' },
  { value: 'tanger', label: 'Tanger' },
  { value: 'agadir', label: 'Agadir' },
  { value: 'fes', label: 'Fès' },
  { value: 'dubai', label: 'Dubaï' },
  { value: 'abu-dhabi', label: 'Abu Dhabi' },
  { value: 'sharjah', label: 'Sharjah' },
  { value: 'ajman', label: 'Ajman' },
  { value: 'rak', label: 'Ras Al Khaimah' },
  { value: 'fujairah', label: 'Fujairah' },
  { value: 'uaq', label: 'Umm Al Quwain' }
];

export const AUTH_COPY: Record<AuthLocale, AuthCopy> = {
  fr: {
    back: 'Retour au site',
    localeLabel: 'Langue',
    visualAlt: 'Villa contemporaine en plein jour, volumes blancs et bassin',
    trust: 'Maroc & Émirats Arabes Unis · 56+ zones analysées · Accès sécurisé',
    live: 'Marché suivi',
    loginEyebrow: 'Espace privé',
    loginBefore: 'Accédez à votre',
    loginAccent: 'espace privé',
    loginAfter: 'Tivela',
    loginLead: 'Connexion sécurisée pour acheteurs, vendeurs, agents, agences et promoteurs.',
    signupEyebrow: 'Onboarding',
    signupBefore: 'Choisissez votre',
    signupAccent: 'rôle',
    signupAfter: 'Tivela',
    signupLead: 'Un parcours clair selon votre métier. Vous pourrez affiner votre profil ensuite.',
    accountBefore: 'Créez votre',
    accountAccent: 'compte',
    accountAfter: 'privé',
    accountLead: 'Quelques informations suffisent pour ouvrir votre espace Maroc & Émirats.',
    email: 'E-mail',
    password: 'Mot de passe',
    fullName: 'Nom complet',
    city: 'Ville',
    cityPlaceholder: 'Maroc ou Émirats',
    agency: 'Nom de l’agence',
    agencyPlaceholder: 'Maison, cabinet ou enseigne',
    company: 'Société ou programme',
    companyPlaceholder: 'Promoteur, marque ou programme',
    showPassword: 'Afficher le mot de passe',
    hidePassword: 'Masquer le mot de passe',
    submitLogin: 'Entrer dans l’espace',
    submitSignup: 'Créer mon accès',
    continue: 'Continuer',
    backStep: 'Changer de rôle',
    magicLink: 'Recevoir un lien magique',
    magicLinkLead: 'Un lien à usage unique, sans mot de passe, envoyé à votre e-mail.',
    sendMagic: 'Envoyer le lien',
    usePassword: 'Utiliser un mot de passe',
    noAccount: 'Pas encore de compte ?',
    createAccount: 'Créer un accès',
    hasAccount: 'Déjà inscrit ?',
    signIn: 'Se connecter',
    demoBanner: 'Mode démonstration : Supabase n’est pas configuré. Vous pouvez explorer l’espace avec le rôle choisi.',
    demoLogin: 'Session démo ouverte. Redirection vers le workspace…',
    demoSignup: 'Profil démo enregistré. Ouverture de votre espace…',
    confirmEmail: 'Compte créé. Confirmez votre e-mail pour activer l’accès, puis reconnectez-vous.',
    magicSent: 'Lien magique envoyé. Ouvrez votre boîte mail pour entrer dans Tivela.',
    loginSuccess: 'Connexion réussie. Ouverture de votre espace…',
    signupSuccess: 'Compte créé. Ouverture de votre espace…',
    required: 'Ce champ est requis.',
    invalidEmail: 'Indiquez un e-mail valide.',
    passwordShort: 'Le mot de passe doit contenir au moins 8 caractères.',
    chooseRole: 'Sélectionnez un rôle pour continuer.',
    stepRole: 'Rôle',
    stepAccount: 'Compte',
    roles: {
      buyer: { title: 'Acheteur / Investisseur', value: 'Maroc & EAU' },
      seller: { title: 'Propriétaire Vendeur', value: 'Estimation & mandats protégés' },
      agent: { title: 'Agent Indépendant', value: 'Pitches & CRM' },
      agency_owner: { title: 'Directeur d’Agence', value: 'Multi-sièges équipe' },
      developer: { title: 'Promoteur', value: 'Programmes neufs' }
    },
    cities: CITIES_FR,
    errors: {
      invalidCredentials: 'E-mail ou mot de passe incorrect.',
      emailNotConfirmed: 'Confirmez d’abord votre e-mail, puis reconnectez-vous.',
      alreadyRegistered: 'Un compte existe déjà avec cet e-mail. Connectez-vous.',
      rateLimit: 'Trop de tentatives. Patientez un instant puis réessayez.',
      generic: 'Impossible de finaliser pour le moment. Réessayez.',
      magicUnavailable: 'Le lien magique nécessite Supabase. Utilisez le mode démo ou un mot de passe.'
    }
  },
  en: {
    back: 'Back to site',
    localeLabel: 'Language',
    visualAlt: 'Contemporary villa in daylight, white volumes and pool',
    trust: 'Morocco & United Arab Emirates · 56+ analysed zones · Secure access',
    live: 'Live market',
    loginEyebrow: 'Private space',
    loginBefore: 'Enter your',
    loginAccent: 'private',
    loginAfter: 'Tivela space',
    loginLead: 'Secure sign-in for buyers, sellers, agents, agencies and developers.',
    signupEyebrow: 'Onboarding',
    signupBefore: 'Choose your',
    signupAccent: 'Tivela',
    signupAfter: 'role',
    signupLead: 'A clear path for the way you work. You can refine your profile later.',
    accountBefore: 'Create your',
    accountAccent: 'private',
    accountAfter: 'account',
    accountLead: 'A few details are enough to open your Morocco & Emirates workspace.',
    email: 'Email',
    password: 'Password',
    fullName: 'Full name',
    city: 'City',
    cityPlaceholder: 'Morocco or Emirates',
    agency: 'Agency name',
    agencyPlaceholder: 'Firm, desk or brand',
    company: 'Company or programme',
    companyPlaceholder: 'Developer, brand or programme',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    submitLogin: 'Enter the workspace',
    submitSignup: 'Create my access',
    continue: 'Continue',
    backStep: 'Change role',
    magicLink: 'Send a magic link',
    magicLinkLead: 'A one-time link, no password, sent to your email.',
    sendMagic: 'Send the link',
    usePassword: 'Use a password',
    noAccount: 'No account yet?',
    createAccount: 'Create access',
    hasAccount: 'Already registered?',
    signIn: 'Sign in',
    demoBanner: 'Demo mode: Supabase is not configured. You can explore the workspace with the selected role.',
    demoLogin: 'Demo session opened. Redirecting to the workspace…',
    demoSignup: 'Demo profile saved. Opening your workspace…',
    confirmEmail: 'Account created. Confirm your email to activate access, then sign in.',
    magicSent: 'Magic link sent. Open your inbox to enter Tivela.',
    loginSuccess: 'Signed in. Opening your workspace…',
    signupSuccess: 'Account created. Opening your workspace…',
    required: 'This field is required.',
    invalidEmail: 'Enter a valid email.',
    passwordShort: 'Password must be at least 8 characters.',
    chooseRole: 'Select a role to continue.',
    stepRole: 'Role',
    stepAccount: 'Account',
    roles: {
      buyer: { title: 'Buyer / Investor', value: 'Morocco & UAE' },
      seller: { title: 'Owner Seller', value: 'Valuation & protected mandates' },
      agent: { title: 'Independent Agent', value: 'Pitches & CRM' },
      agency_owner: { title: 'Agency Director', value: 'Multi-seat team' },
      developer: { title: 'Developer', value: 'New-build programmes' }
    },
    cities: [
      { value: 'casablanca', label: 'Casablanca' },
      { value: 'marrakech', label: 'Marrakesh' },
      { value: 'rabat', label: 'Rabat' },
      { value: 'tanger', label: 'Tangier' },
      { value: 'agadir', label: 'Agadir' },
      { value: 'fes', label: 'Fez' },
      { value: 'dubai', label: 'Dubai' },
      { value: 'abu-dhabi', label: 'Abu Dhabi' },
      { value: 'sharjah', label: 'Sharjah' },
      { value: 'ajman', label: 'Ajman' },
      { value: 'rak', label: 'Ras Al Khaimah' },
      { value: 'fujairah', label: 'Fujairah' },
      { value: 'uaq', label: 'Umm Al Quwain' }
    ],
    errors: {
      invalidCredentials: 'Incorrect email or password.',
      emailNotConfirmed: 'Confirm your email first, then sign in.',
      alreadyRegistered: 'An account already exists with this email. Sign in.',
      rateLimit: 'Too many attempts. Wait a moment and try again.',
      generic: 'Unable to complete this right now. Try again.',
      magicUnavailable: 'Magic link requires Supabase. Use demo mode or a password.'
    }
  },
  ar: {
    back: 'العودة إلى الموقع',
    localeLabel: 'اللغة',
    visualAlt: 'فيلا معاصرة في وضح النهار، كتل بيضاء ومسبح',
    trust: 'المغرب والإمارات العربية المتحدة · أكثر من 56 منطقة محللة · دخول آمن',
    live: 'سوق مباشر',
    loginEyebrow: 'مساحة خاصة',
    loginBefore: 'ادخل إلى',
    loginAccent: 'مساحتك الخاصة',
    loginAfter: 'Tivela',
    loginLead: 'دخول آمن للمشترين والبائعين والوكلاء والوكالات والمطورين.',
    signupEyebrow: 'التسجيل',
    signupBefore: 'اختر',
    signupAccent: 'دورك',
    signupAfter: 'في Tivela',
    signupLead: 'مسار واضح حسب مهنتك. يمكنك إكمال ملفك لاحقاً.',
    accountBefore: 'أنشئ',
    accountAccent: 'حسابك',
    accountAfter: 'الخاص',
    accountLead: 'بعض المعلومات تكفي لفتح مساحتك في المغرب والإمارات.',
    email: 'البريد الإلكتروني',
    password: 'كلمة المرور',
    fullName: 'الاسم الكامل',
    city: 'المدينة',
    cityPlaceholder: 'المغرب أو الإمارات',
    agency: 'اسم الوكالة',
    agencyPlaceholder: 'المكتب أو العلامة',
    company: 'الشركة أو المشروع',
    companyPlaceholder: 'المطور أو المشروع',
    showPassword: 'إظهار كلمة المرور',
    hidePassword: 'إخفاء كلمة المرور',
    submitLogin: 'دخول المساحة',
    submitSignup: 'إنشاء حسابي',
    continue: 'متابعة',
    backStep: 'تغيير الدور',
    magicLink: 'استلام رابط سحري',
    magicLinkLead: 'رابط لمرة واحدة، بلا كلمة مرور، يُرسل إلى بريدك.',
    sendMagic: 'إرسال الرابط',
    usePassword: 'استخدام كلمة المرور',
    noAccount: 'ليس لديك حساب؟',
    createAccount: 'إنشاء حساب',
    hasAccount: 'لديك حساب؟',
    signIn: 'تسجيل الدخول',
    demoBanner: 'وضع تجريبي: Supabase غير مُعد. يمكنك استكشاف المساحة بالدور المختار.',
    demoLogin: 'تم فتح جلسة تجريبية. جارٍ التحويل إلى المساحة…',
    demoSignup: 'تم حفظ الملف التجريبي. جارٍ فتح مساحتك…',
    confirmEmail: 'تم إنشاء الحساب. أكّد بريدك لتفعيل الدخول ثم سجّل مجدداً.',
    magicSent: 'تم إرسال الرابط السحري. افتح بريدك للدخول إلى Tivela.',
    loginSuccess: 'تم تسجيل الدخول. جارٍ فتح مساحتك…',
    signupSuccess: 'تم إنشاء الحساب. جارٍ فتح مساحتك…',
    required: 'هذا الحقل مطلوب.',
    invalidEmail: 'أدخل بريداً صالحاً.',
    passwordShort: 'يجب أن تحتوي كلمة المرور على 8 أحرف على الأقل.',
    chooseRole: 'اختر دوراً للمتابعة.',
    stepRole: 'الدور',
    stepAccount: 'الحساب',
    roles: {
      buyer: { title: 'مشترٍ / مستثمر', value: 'المغرب والإمارات' },
      seller: { title: 'مالك بائع', value: 'تقدير ووكالات محمية' },
      agent: { title: 'وكيل مستقل', value: 'عروض وإدارة علاقات' },
      agency_owner: { title: 'مدير وكالة', value: 'فريق متعدد المقاعد' },
      developer: { title: 'مطوّر عقاري', value: 'مشاريع جديدة' }
    },
    cities: [
      { value: 'casablanca', label: 'الدار البيضاء' },
      { value: 'marrakech', label: 'مراكش' },
      { value: 'rabat', label: 'الرباط' },
      { value: 'tanger', label: 'طنجة' },
      { value: 'agadir', label: 'أكادير' },
      { value: 'fes', label: 'فاس' },
      { value: 'dubai', label: 'دبي' },
      { value: 'abu-dhabi', label: 'أبوظبي' },
      { value: 'sharjah', label: 'الشارقة' },
      { value: 'ajman', label: 'عجمان' },
      { value: 'rak', label: 'رأس الخيمة' },
      { value: 'fujairah', label: 'الفجيرة' },
      { value: 'uaq', label: 'أم القيوين' }
    ],
    errors: {
      invalidCredentials: 'البريد أو كلمة المرور غير صحيحة.',
      emailNotConfirmed: 'أكّد بريدك أولاً ثم سجّل الدخول.',
      alreadyRegistered: 'يوجد حساب بهذا البريد. سجّل الدخول.',
      rateLimit: 'محاولات كثيرة. انتظر قليلاً ثم أعد المحاولة.',
      generic: 'تعذر الإكمال الآن. أعد المحاولة.',
      magicUnavailable: 'الرابط السحري يحتاج Supabase. استخدم الوضع التجريبي أو كلمة المرور.'
    }
  }
};

export function authCopy(locale: string): AuthCopy {
  if (locale === 'en' || locale === 'ar') return AUTH_COPY[locale];
  return AUTH_COPY.fr;
}
