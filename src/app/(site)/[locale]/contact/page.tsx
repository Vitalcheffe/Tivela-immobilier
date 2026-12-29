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
      <header className="bg-surface border-b border-line">
        <div className="max-w-site mx-auto px-4 md:px-6 py-12">
          <h1 className="font-display text-3xl md:text-4xl font-bold">{t('title')}</h1>
          <p className="mt-3 text-muted">{t('subtitle')}</p>
        </div>
      </header>
      <section className="max-w-site mx-auto px-4 md:px-6 py-12 grid gap-10 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-4 text-sm">
          {SITE.contactEmail ? <p><strong>{t('email')}</strong> — {SITE.contactEmail}</p> : null}
          {SITE.contactPhone ? <p><strong>{t('phone')}</strong> — {SITE.contactPhone}</p> : null}
          <p>Casablanca — Casa Anfa<br />Dubaï — Downtown</p>
        </div>
        <ContactForm />
      </section>
    </>
  );
}
