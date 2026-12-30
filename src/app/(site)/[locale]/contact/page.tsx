import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ContactForm } from '@/components/contact/ContactForm';
import { buildMetadata, realEstateAgentJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import { SITE } from '@/lib/constants';
import type { Locale } from '@/i18n/routing';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'contact' });
  return buildMetadata({
    title: `${t('title')} — Tivela Immobilier`,
    description: t('subtitle'),
    path: '/contact',
    locale: locale as Locale
  });
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations({ locale, namespace: 'contact' });

  return (
    <>
      <JsonLd data={realEstateAgentJsonLd()} />
      <header className="px-4 pt-4 md:px-8">
        <div className="mx-auto max-w-[1180px] rounded-[32px] border border-[#E7E3DC] bg-white px-6 py-12 md:px-10">
          <span className="pill-peach">{locale === 'en' ? 'Contact' : locale === 'ar' ? 'تواصل' : 'Contact'}</span>
          <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight md:text-5xl">{t('title')}</h1>
          <p className="mt-3 text-muted">{t('subtitle')}</p>
        </div>
      </header>
      <section className="px-4 py-12 md:px-8">
        <div className="mx-auto grid max-w-[1180px] gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="rounded-[28px] border border-[#E7E3DC] bg-white p-6 text-sm shadow-card">
          {SITE.contactEmail ? <p><strong>{t('email')}</strong> — {SITE.contactEmail}</p> : null}
          {SITE.contactPhone ? <p className="mt-3"><strong>{t('phone')}</strong> — {SITE.contactPhone}</p> : null}
          <p className="mt-3 leading-6 text-[#5C5852]">{locale === 'en' ? 'Casablanca — Casa Anfa' : locale === 'ar' ? 'الدار البيضاء — أنفا' : 'Casablanca — Casa Anfa'}<br />{locale === 'ar' ? 'دبي — وسط المدينة' : 'Dubai — Downtown'}</p>
        </div>
        <ContactForm />
        </div>
      </section>
    </>
  );
}
