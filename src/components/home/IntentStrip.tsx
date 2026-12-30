'use client';

import { useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';

const ITEMS = {
  fr: [
    { href: '/collection?intent=buy', title: 'Habiter', text: 'Chercher un bien pour y vivre, au Maroc ou aux Émirats.' },
    { href: '/collection?intent=invest', title: 'Investir', text: 'Lire rendement, ticket et liquidité avant la visite.' },
    { href: '/guides', title: 'Acheter depuis l’étranger', text: 'Protocole MRE : budget total, annonce, micro-marché, acte.' },
    { href: '/sell', title: 'Vendre', text: 'Estimer une fourchette, puis publier ou demander un accompagnement.' },
    { href: '/match', title: 'Tivela Match', text: 'Cinq réponses pour classer des zones réelles au Maroc et aux Émirats.' }
  ],
  en: [
    { href: '/collection?intent=buy', title: 'Live', text: 'Search a home to live in, in Morocco or the UAE.' },
    { href: '/collection?intent=invest', title: 'Invest', text: 'Read yield, ticket and liquidity before the visit.' },
    { href: '/guides', title: 'Buy from abroad', text: 'Remote protocol: total budget, listing, micro-market, deed.' },
    { href: '/sell', title: 'Sell', text: 'See an estimated range, then publish or ask for help.' },
    { href: '/match', title: 'Tivela Match', text: 'Five answers that rank real zones in Morocco and the UAE.' }
  ],
  ar: [
    { href: '/collection?intent=buy', title: 'للسكن', text: 'ابحث عن منزل للعيش في المغرب أو الإمارات.' },
    { href: '/collection?intent=invest', title: 'للاستثمار', text: 'اقرأ العائد والتذكرة والسيولة قبل الزيارة.' },
    { href: '/guides', title: 'الشراء من الخارج', text: 'بروتوكول عن بعد: الميزانية والإعلان والسوق الجزئي والعقد.' },
    { href: '/sell', title: 'للبيع', text: 'اطلع على نطاق تقديري ثم انشر أو اطلب مرافقة.' },
    { href: '/match', title: 'تيفيلا ماتش', text: 'خمس إجابات لترتيب مناطق حقيقية في المغرب والإمارات.' }
  ]
};

export function IntentStrip() {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  return (
    <section className="mx-auto max-w-[1180px] px-4 py-6 md:px-8">
      <div className="grid gap-3 md:grid-cols-5">
        {ITEMS[locale].map((item) => (
          <Link key={item.href} href={item.href} className="rounded-[24px] bg-white/80 p-4 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift">
            <p className="text-sm font-semibold">{item.title}</p>
            <p className="mt-2 text-xs leading-5 text-muted">{item.text}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
