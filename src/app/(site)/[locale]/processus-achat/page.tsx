import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { buildMetadata } from '@/lib/seo';
import type { Locale } from '@/i18n/routing';

const COPY = {
  fr: {
    title: 'Processus d’achat',
    description: 'Étapes d’achat au Maroc et à Dubaï, sans promesse de délai.',
    ma: 'Maroc',
    ae: 'Dubaï',
    maSteps: ['Lire la médiane de zone et le titre foncier.', 'Vérifier les frais de notaire et le financement.', 'Visiter, puis signer le compromis chez le notaire.', 'Payer le solde et enregistrer l’acte.'],
    aeSteps: ['Lire la médiane de zone et le permis du projet.', 'Vérifier les frais DLD et le calendrier promoteur.', 'Réserver, puis signer le SPA.', 'Enregistrer le transfert auprès du Dubai Land Department.'],
    note: 'Ces étapes sont un cadre public. Elles ne remplacent pas un notaire, un avocat ou un conseiller réglementé.'
  },
  en: {
    title: 'Buying process',
    description: 'Buying steps in Morocco and Dubai, with no promised timeline.',
    ma: 'Morocco',
    ae: 'Dubai',
    maSteps: ['Read the zone median and the land title.', 'Check notary fees and financing.', 'Visit, then sign the preliminary deed with the notary.', 'Pay the balance and register the deed.'],
    aeSteps: ['Read the zone median and the project permit.', 'Check DLD fees and the developer schedule.', 'Reserve, then sign the SPA.', 'Register the transfer with the Dubai Land Department.'],
    note: 'These steps are a public frame. They do not replace a notary, a lawyer or a regulated adviser.'
  },
  ar: {
    title: 'مسار الشراء',
    description: 'خطوات الشراء في المغرب ودبي دون وعد بمهلة.',
    ma: 'المغرب',
    ae: 'دبي',
    maSteps: ['اقرأ وسيط المنطقة والرسم العقاري.', 'تحقق من رسوم الموثق والتمويل.', 'زر العقار ثم وقّع الوعد لدى الموثق.', 'ادفع الرصيد وسجّل العقد.'],
    aeSteps: ['اقرأ وسيط المنطقة وترخيص المشروع.', 'تحقق من رسوم دائرة الأراضي وجدول المطوّر.', 'احجز ثم وقّع عقد البيع.', 'سجّل النقل لدى دائرة الأراضي والأملاك في دبي.'],
    note: 'هذه الخطوات إطار عام. لا تغني عن موثق أو محام أو مستشار مرخّص.'
  }
} as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as Locale;
  return buildMetadata({ title: `${COPY[loc].title} — Tivela`, description: COPY[loc].description, path: '/processus-achat', locale: loc });
}

export default async function BuyingProcessPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as 'fr' | 'en' | 'ar';
  const t = COPY[loc];
  setRequestLocale(loc);
  return (
    <div className="mx-auto max-w-[880px] px-4 py-12 md:px-8">
      <h1 className="font-display text-[clamp(1.8rem,5vw,3rem)] font-semibold tracking-tight">{t.title}</h1>
      <p className="mt-3 text-sm leading-6 text-[#5C5852]">{t.note}</p>
      <Link href="/diaspora" className="mt-5 inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">
        {loc === 'en' ? 'Seven-step path from abroad' : loc === 'ar' ? 'المسار من سبع مراحل من الخارج' : 'Parcours en sept étapes depuis l’étranger'}
      </Link>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {[{ title: t.ma, steps: t.maSteps, href: '/profils/mre' }, { title: t.ae, steps: t.aeSteps, href: '/profils/golden-visa' }].map((block) => (
          <section key={block.title} className="rounded-[28px] border border-[#E7E3DC] bg-white p-6">
            <h2 className="text-xl font-semibold">{block.title}</h2>
            <ol className="mt-4 space-y-3 text-sm leading-6 text-[#5C5852]">
              {block.steps.map((step, index) => (
                <li key={step}>{index + 1}. {step}</li>
              ))}
            </ol>
            <Link href={block.href} className="mt-5 inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">
              {block.title}
            </Link>
          </section>
        ))}
      </div>
    </div>
  );
}
