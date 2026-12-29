import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ContactForm } from '@/components/contact/ContactForm';
import { buildMetadata, realEstateAgentJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import { SITE } from '@/lib/constants';
import { MapPin, Mail, Phone } from 'lucide-react';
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
  const tHome = await getTranslations({ locale, namespace: 'home' });

  return (
    <>
      <JsonLd data={realEstateAgentJsonLd()} />
      <header className="bg-obsidian pt-14 md:pt-20 pb-10">
        <div className="max-w-editorial mx-auto px-5 md:px-8">
          <p className="eyebrow text-brass mb-4">Casablanca ↔ Dubaï</p>
          <h1 className="font-display text-4xl md:text-6xl font-medium text-alabaster">{t('title')}</h1>
          <p className="mt-4 text-[15px] text-slate max-w-xl">{t('subtitle')}</p>
        </div>
      </header>

      <section className="bg-obsidian pb-20 md:pb-28">
        <div className="max-w-editorial mx-auto px-5 md:px-8 grid gap-10 lg:grid-cols-[1fr_1.2fr] items-start">
          {/* Coordonnées */}
          <div className="space-y-8">
            {SITE.contactEmail ? (
              <div className="flex items-start gap-4">
                <span className="w-10 h-10 rounded-full border border-brass/30 bg-brass/10 flex items-center justify-center shrink-0">
                  <Mail size={16} className="text-brass" />
                </span>
                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-slate mb-1">{t('email')}</p>
                  <a href={`mailto:${SITE.contactEmail}`} className="text-[15px] text-alabaster link-quiet">{SITE.contactEmail}</a>
                </div>
              </div>
            ) : null}
            {SITE.contactPhone ? (
              <div className="flex items-start gap-4">
                <span className="w-10 h-10 rounded-full border border-brass/30 bg-brass/10 flex items-center justify-center shrink-0">
                  <Phone size={16} className="text-brass" />
                </span>
                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-slate mb-1">{t('phone')}</p>
                  <a href={`tel:${SITE.contactPhone}`} className="text-[15px] text-alabaster link-quiet">{SITE.contactPhone}</a>
                </div>
              </div>
            ) : null}
            <div className="flex items-start gap-4">
              <span className="w-10 h-10 rounded-full border border-brass/30 bg-brass/10 flex items-center justify-center shrink-0">
                <MapPin size={16} className="text-brass" />
              </span>
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-slate mb-1">Bureaux</p>
                <p className="text-[15px] text-alabaster/85 leading-relaxed">
                  Casablanca — Casa Anfa<br />Dubaï — Downtown
                </p>
              </div>
            </div>
            <div className="rounded-[4px] border border-limestone/12 bg-charcoal p-6">
              <p className="text-[12.5px] leading-relaxed text-slate">
                {tHome('rdvSubtitle')}
              </p>
            </div>
          </div>

          {/* Formulaire */}
          <ContactForm />
        </div>
      </section>
    </>
  );
}
