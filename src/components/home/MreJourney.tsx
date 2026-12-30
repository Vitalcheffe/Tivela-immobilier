'use client';

import { useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';

const STEPS = {
  fr: [
    'Cadrer le budget total, frais compris',
    'Vérifier l’annonce et qui la publie',
    'Comparer au micro-marché, pas à la ville',
    'Instruire le bien et le promoteur',
    'Organiser une visite à distance guidée',
    'Relire le compromis avant de s’engager',
    'Acte, paiement et inscription'
  ],
  en: [
    'Frame the total budget, fees included',
    'Check the listing and who published it',
    'Compare with the micro-market, not the city',
    'Review the asset and the developer',
    'Plan a guided remote visit',
    'Read the preliminary contract before committing',
    'Deed, payment and registration'
  ],
  ar: [
    'تحديد الميزانية الكاملة مع الرسوم',
    'التحقق من الإعلان ومن ينشره',
    'المقارنة مع السوق الجزئي لا المدينة',
    'فحص العقار والمطوّر',
    'تنظيم زيارة موجّهة عن بعد',
    'مراجعة العقد التمهيدي قبل الالتزام',
    'العقد والدفع والتسجيل'
  ]
};

export function MreJourney() {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const steps = STEPS[locale];
  return (
    <section className="mx-auto max-w-[1180px] px-4 py-10 md:px-8 md:py-16">
      <span className="pill-peach">{locale === 'ar' ? 'مشترون عن بعد' : locale === 'en' ? 'Remote buyers' : 'Acheteurs à distance'}</span>
      <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight md:text-5xl">
        {locale === 'ar' ? <>سبع خطوات قبل <em className="font-editorial">التوقيع</em></> : locale === 'en' ? <>Seven steps before <em className="font-editorial">signing</em></> : <>Sept étapes avant de <em className="font-editorial">signer</em></>}
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
        {locale === 'en'
          ? 'The same sequence works in reverse for Moroccan buyers looking at the UAE. Advances, double billing and fictitious sales stay flagged.'
          : locale === 'ar'
            ? 'نفس التسلسل يعمل بالعكس للمشترين المغاربة في الإمارات. تبقى الدفعات المسبقة والفوترة المزدوجة والبيع الوهمي معلّمة.'
            : 'La même séquence vaut à l’envers pour un acheteur marocain aux Émirats. Acomptes, double facturation et ventes fictives restent signalés.'}
      </p>
      <ol className="mt-8 grid gap-3 md:grid-cols-2">
        {steps.map((step, index) => (
          <li key={step} className="flex gap-3 rounded-[22px] bg-white p-4 shadow-card">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink text-sm font-semibold text-white">{index + 1}</span>
            <p className="pt-1.5 text-sm font-medium">{step}</p>
          </li>
        ))}
      </ol>
      <Link href="/guides" className="btn-primary mt-6">{locale === 'en' ? 'Read the guides' : locale === 'ar' ? 'اقرأ الأدلة' : 'Lire les guides'}</Link>
    </section>
  );
}
