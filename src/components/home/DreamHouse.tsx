'use client';

import Image from 'next/image';
import { useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';

const CARDS = {
  fr: [
    { title: 'Propriétés sélectionnées', text: 'Villas, penthouses et off-plan photographiés, avec prix lisibles dans la devise active.', href: '/collection' },
    { title: 'Prévision de plus-value', text: 'Smart Estimate et historique indicatif pour lire le potentiel d’un bien avant la visite.', href: '/collection' },
    { title: 'Optimisation portefeuille', text: 'Workspace multi-rôles pour suivre mandats, visites et pipeline Casa ↔ Dubaï.', href: '/workspace' }
  ],
  en: [
    { title: 'Selected properties', text: 'Photographed villas, penthouses and off-plan homes, priced in the active currency.', href: '/collection' },
    { title: 'Capital-gain forecast', text: 'Smart Estimate and an indicative history to read a home’s potential before the visit.', href: '/collection' },
    { title: 'Portfolio optimization', text: 'A multi-role workspace to track mandates, viewings and the Casa ↔ Dubai pipeline.', href: '/workspace' }
  ],
  ar: [
    { title: 'عقارات مختارة', text: 'فلل وبنتهاوس ومشاريع مصوّرة بأسعار واضحة بالعملة النشطة.', href: '/collection' },
    { title: 'توقع زيادة القيمة', text: 'تقدير ذكي وسجل إرشادي لقراءة إمكانات العقار قبل الزيارة.', href: '/collection' },
    { title: 'تحسين المحفظة', text: 'مساحة متعددة الأدوار لمتابعة التفويضات والزيارات بين الدار البيضاء ودبي.', href: '/workspace' }
  ]
};

export function DreamHouse() {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const cards = CARDS[locale];
  const more = locale === 'ar' ? 'اعرف المزيد >' : locale === 'en' ? 'Find more >' : 'En savoir plus >';

  return (
    <section className="mx-auto max-w-[1180px] px-4 py-10 md:px-8 md:py-16">
      <div className="relative overflow-hidden rounded-[32px] bg-[linear-gradient(180deg,#cfe4ff_0%,#e7f1ff_42%,#f7f8fc_100%)] px-4 pb-6 pt-12 md:px-8 md:pt-16">
        <h2 className={`relative z-0 mx-auto max-w-5xl text-center font-display text-[clamp(2.2rem,6vw,4.8rem)] font-semibold tracking-tight ${locale === 'ar' ? 'leading-[1.3]' : 'leading-[0.98]'}`}>
          {locale === 'ar' ? (
            <>استثمر اليوم في <em className="font-editorial text-cobalt">فيلا</em> أحلامك</>
          ) : locale === 'en' ? (
            <>Invest Today in a <em className="font-editorial text-cobalt">Dream</em> House</>
          ) : (
            <>Investissez dans <em className="font-editorial text-cobalt">la Villa</em> de vos rêves</>
          )}
        </h2>
        <div className="relative z-10 mx-auto -mt-2 max-w-4xl md:-mt-4">
          <Image
            src="/media/editorial/dream-villa-cutout.webp"
            alt=""
            width={1600}
            height={961}
            className="mx-auto h-auto w-full object-contain drop-shadow-[0_28px_50px_rgba(18,40,70,0.18)] [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)]"
            sizes="(min-width: 1024px) 896px, 100vw"
          />
        </div>
        <div className="relative z-30 mt-[-48px] grid gap-4 md:mt-[-64px] md:grid-cols-3">
          {cards.map((card) => (
            <article key={card.title} className="glass rounded-[24px] p-5">
              <h3 className="text-lg font-semibold">{card.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{card.text}</p>
              <Link href={card.href} className="mt-4 inline-flex text-sm font-semibold text-ink">
                {more}
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
