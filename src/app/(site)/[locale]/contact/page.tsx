import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { ContactForm } from '@/components/contact/ContactForm';
import { buildMetadata, realEstateAgentJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import { SITE } from '@/lib/constants';
import { CONTACT_ZONES, digitsOnly } from '@/lib/contact';
import { routing, type Locale } from '@/i18n/routing';

const COPY = {
  fr: {
    eyebrow: 'Contact',
    title: 'Parlons de votre projet.',
    accent: 'Maroc ↔ Émirats Arabes Unis.',
    lead: 'Achat, vente, partenariat ou presse. Un message court, puis un retour de l’équipe.',
    channels: 'Écrire directement',
    whatsapp: 'WhatsApp',
    email: 'Email',
    phone: 'Téléphone',
    zones: 'Zones couvertes',
    morocco: 'Maroc',
    uae: 'Émirats arabes unis',
    faq: 'Questions fréquentes',
    faqs: [
      ['Sous quel délai répondez-vous ?', 'L’équipe revient vers vous sous 24 h après l’envoi du formulaire.'],
      ['Quels marchés sont couverts ?', 'Le Maroc, dont Casablanca, Bouskoura, Marrakech, Rabat, Tanger et Agadir, et les sept émirats. Les médianes publiées existent aujourd’hui surtout à Dubaï ; les autres places restent navigables sans chiffre inventé.'],
      ['Puis-je proposer un partenariat ?', 'Oui. Choisissez « Agence ou promoteur » dans le formulaire. La demande arrive dans le suivi des leads.'],
      ['Une adresse est-elle publiée ?', 'Aucune adresse postale n’est publiée tant qu’elle n’est pas fournie. Le formulaire reste le canal de contact.']
    ]
  },
  en: {
    eyebrow: 'Contact',
    title: 'Tell us about the project.',
    accent: 'Morocco ↔ United Arab Emirates.',
    lead: 'Buying, selling, partnership or press. A short note, then a reply from the team.',
    channels: 'Write directly',
    whatsapp: 'WhatsApp',
    email: 'Email',
    phone: 'Phone',
    zones: 'Covered markets',
    morocco: 'Morocco',
    uae: 'United Arab Emirates',
    faq: 'Short FAQ',
    faqs: [
      ['How quickly do you reply?', 'The team replies within 24 hours after the form is sent.'],
      ['Which markets are covered?', 'Morocco, including Casablanca, Bouskoura, Marrakesh, Rabat, Tangier and Agadir, and all seven emirates. Published medians are currently concentrated in Dubai; the other places stay navigable without invented figures.'],
      ['Can I propose a partnership?', 'Yes. Choose “Agency or developer” in the form. The request enters the lead follow-up.'],
      ['Is a street address published?', 'No postal address is published until one is supplied. The form remains the contact channel.']
    ]
  },
  ar: {
    eyebrow: 'تواصل',
    title: 'حدّثنا عن مشروعك.',
    accent: 'المغرب ↔ الإمارات العربية المتحدة.',
    lead: 'شراء أو بيع أو شراكة أو صحافة. رسالة قصيرة، ثم رد من الفريق.',
    channels: 'مراسلة مباشرة',
    whatsapp: 'واتساب',
    email: 'البريد الإلكتروني',
    phone: 'الهاتف',
    zones: 'المناطق المشمولة',
    morocco: 'المغرب',
    uae: 'الإمارات العربية المتحدة',
    faq: 'أسئلة قصيرة',
    faqs: [
      ['متى يصل الرد؟', 'يرد الفريق خلال 24 ساعة بعد إرسال النموذج.'],
      ['ما الأسواق المشمولة؟', 'المغرب، ومنه الدار البيضاء وبوسكورة ومراكش والرباط وطنجة وأكادير، والإمارات السبع. الوسطاء المنشورة اليوم مركّزة في دبي، وتبقى الأماكن الأخرى قابلة للتصفح دون أرقام مختلقة.'],
      ['هل يمكن اقتراح شراكة؟', 'نعم. اختر «وكالة أو مطوّر» في النموذج. يصل الطلب إلى متابعة العملاء.'],
      ['هل يُنشر عنوان بريدي؟', 'لا يُنشر أي عنوان بريدي ما لم يُقدَّم. يبقى النموذج قناة التواصل.']
    ]
  }
} as const;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = locale === 'en' || locale === 'ar' ? locale : 'fr';
  const t = COPY[loc];
  return buildMetadata({
    title: loc === 'en' ? 'Contact Tivela Immobilier' : loc === 'ar' ? 'تواصل مع تيڤيلا العقارية' : 'Contacter Tivela Immobilier',
    description: t.lead,
    path: '/contact',
    locale: loc as Locale
  });
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const loc = locale === 'en' || locale === 'ar' ? locale : 'fr';
  const t = COPY[loc];
  const whatsapp = digitsOnly(SITE.whatsappPhone);
  const email = SITE.contactEmail.trim();
  const phone = SITE.contactPhone.trim();

  return (
    <>
      <JsonLd data={realEstateAgentJsonLd()} />
      <header className="px-4 pt-4 md:px-8">
        <div className="mx-auto max-w-[1180px] rounded-[32px] border border-[#E7E3DC] bg-white px-6 py-10 md:px-10 md:py-14">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">{t.eyebrow}</p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-semibold tracking-tight md:text-5xl">
            {t.title} <em className="font-editorial">{t.accent}</em>
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#5C5852] md:text-base">{t.lead}</p>
        </div>
      </header>

      <section className="px-4 py-8 md:px-8 md:py-12">
        <div className="mx-auto grid max-w-[1180px] gap-6 lg:grid-cols-[0.85fr_1.15fr]">
          <aside className="space-y-4">
            {whatsapp || email || phone ? (
              <div className="rounded-[28px] border border-[#E7E3DC] bg-white p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{t.channels}</p>
                <div className="mt-4 flex flex-col gap-2">
                  {whatsapp ? (
                    <a
                      href={`https://wa.me/${whatsapp}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#111111] px-5 text-sm font-semibold text-white"
                    >
                      {t.whatsapp}
                    </a>
                  ) : null}
                  {email ? (
                    <a href={`mailto:${email}`} className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#E7E3DC] px-5 text-sm font-semibold">
                      {t.email}
                    </a>
                  ) : null}
                  {phone ? (
                    <a href={`tel:${phone}`} className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#E7E3DC] px-5 text-sm font-semibold">
                      {t.phone}
                    </a>
                  ) : null}
                </div>
              </div>
            ) : null}

            <div className="rounded-[28px] border border-[#E7E3DC] bg-white p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{t.zones}</p>
              <p className="mt-4 text-sm font-semibold">{t.morocco}</p>
              <p className="mt-1 text-sm leading-6 text-[#5C5852]">{CONTACT_ZONES.ma[loc].join(' · ')}</p>
              <p className="mt-4 text-sm font-semibold">{t.uae}</p>
              <p className="mt-1 text-sm leading-6 text-[#5C5852]">{CONTACT_ZONES.ae[loc].join(' · ')}</p>
            </div>

            <div className="rounded-[28px] border border-[#E7E3DC] bg-white p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{t.faq}</p>
              <div className="mt-3 divide-y divide-[#E7E3DC]">
                {t.faqs.map(([question, answer]) => (
                  <details key={question} className="py-3">
                    <summary className="inline-flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">{question}</summary>
                    <p className="mt-2 text-sm leading-6 text-[#5C5852]">{answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </aside>

          <ContactForm locale={loc} />
        </div>
      </section>
    </>
  );
}
