import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { PropertyGallery } from '@/components/property/PropertyGallery';
import { Simulator } from '@/components/property/Simulator';
import { PropertyActions } from '@/components/property/PropertyActions';
import { PropertyStickyBar } from '@/components/property/PropertyStickyBar';
import { PropertyCard } from '@/components/collection/PropertyCard';
import { getNeighborhoodBySlug, getProperties, getProperty } from '@/lib/data';
import { CATEGORY_LABELS, STATUS_LABELS, cityLabel } from '@/lib/constants';
import { bathroomsOf, listingIntentOf, pricePerSqm } from '@/lib/property';
import { buildMetadata, residenceJsonLd, breadcrumbJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import { Price } from '@/components/ui/Price';
import type { Locale } from '@/i18n/routing';
import { properties as seedProperties } from '@/lib/data/seed/properties';

export function generateStaticParams() {
  return ['fr', 'en', 'ar'].flatMap((locale) => seedProperties.map((p) => ({ locale, slug: p.slug })));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const p = await getProperty(slug);
  if (!p) return {};
  const title = locale === 'ar' ? p.title_ar : locale === 'en' ? p.title_en : p.title_fr;
  const description = (locale === 'ar' ? p.description_ar : locale === 'en' ? p.description_en : p.description_fr).slice(0, 155);
  return buildMetadata({
    title: `${title} — Tivela Immobilier`,
    description,
    path: `/collection/${slug}`,
    locale: locale as Locale,
    ogImage: p.gallery.find((g) => g.src)?.src
  });
}

export default async function PropertyPage({
  params
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale as Locale);
  const p = await getProperty(slug);
  if (!p) notFound();

  const t = await getTranslations({ locale, namespace: 'property' });
  const tCommon = await getTranslations({ locale, namespace: 'common' });
  const loc = locale as 'fr' | 'en' | 'ar';

  const title = loc === 'ar' ? p.title_ar : loc === 'en' ? p.title_en : p.title_fr;
  const description = loc === 'ar' ? p.description_ar : loc === 'en' ? p.description_en : p.description_fr;
  const tags = loc === 'ar' ? p.tags_ar : loc === 'en' ? p.tags_en : p.tags_fr;
  const hood = await getNeighborhoodBySlug(p.neighborhood_slug);
  const all = await getProperties();
  const similar = all.filter((x) => x.slug !== p.slug && (x.city === p.city || x.category === p.category)).slice(0, 3);
  const images = p.gallery.filter((g) => g.src).map((g) => ({ src: g.src as string, alt: loc === 'ar' ? g.alt_ar : loc === 'en' ? g.alt_en : g.alt_fr }));
  const hoodName = hood ? (loc === 'ar' ? hood.name_ar : loc === 'en' ? hood.name_en : hood.name_fr) : null;
  const hoodDesc = hood ? (loc === 'ar' ? hood.description_ar : loc === 'en' ? hood.description_en : hood.description_fr) : null;
  const baths = bathroomsOf(p);

  return (
    <>
      <JsonLd
        data={[
          residenceJsonLd(p, hood),
          breadcrumbJsonLd([
            { name: 'Tivela', url: `/${locale}` },
            { name: tCommon('discover'), url: `/${locale}/collection` },
            { name: title, url: `/${locale}/collection/${slug}` }
          ])
        ]}
      />

      <div className="max-w-site mx-auto px-4 md:px-6 pt-6 pb-24">
        <nav className="flex items-center gap-2 text-xs text-muted mb-4">
          <Link href="/" className="hover:text-brand">Tivela</Link>
          <span>/</span>
          <Link href="/collection" className="hover:text-brand">{tCommon('discover')}</Link>
          <span>/</span>
          <span className="text-ink truncate">{title}</span>
        </nav>

        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-6">
          <div>
            <p className="text-sm text-brand font-semibold mb-2">
              {cityLabel(p.city, loc)} {hoodName ? `· ${hoodName}` : ''} · {CATEGORY_LABELS[p.category][loc]}
            </p>
            <h1 className="font-display text-3xl md:text-4xl font-bold">{title}</h1>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
              {p.bedrooms_min ? <span>{p.bedrooms_min === p.bedrooms_max ? p.bedrooms_min : `${p.bedrooms_min}–${p.bedrooms_max}`} {tCommon('bedrooms')}</span> : null}
              {baths.min ? <span>{baths.min === baths.max ? baths.min : `${baths.min}–${baths.max}`} {tCommon('bathrooms')}</span> : null}
              <span>{p.surface_min === p.surface_max ? p.surface_min : `${p.surface_min}–${p.surface_max}`} m²</span>
              <span>{STATUS_LABELS[p.status][loc]}</span>
              <span className="text-yield font-semibold">{p.estimated_yield.toFixed(1)}%</span>
            </div>
          </div>
          <div className="text-start lg:text-end">
            <Price amount={p.base_price} from={p.currency} className="text-2xl font-bold" />
            <p className="text-xs text-muted mt-1"><Price amount={pricePerSqm(p)} from={p.currency} /> / m²</p>
            {p.is_demo ? <p className="mt-2 text-[11px] text-amber-800 bg-amber-50 inline-block px-2 py-1 rounded">{tCommon('demoNotice')}</p> : null}
            {listingIntentOf(p) === 'rent' ? <p className="text-xs text-muted">{tCommon('month')}</p> : null}
          </div>
        </div>

        <PropertyGallery images={images.length ? images : [{ src: '/media/library/villa-01.jpg', alt: title }]} />

        <div className="mt-10 grid gap-10 lg:grid-cols-[1.6fr_1fr] items-start">
          <div className="space-y-10">
            <section>
              <h2 className="font-display text-2xl font-bold mb-3">{t('description')}</h2>
              <p className="text-[15px] leading-7 text-ink/80">{description}</p>
            </section>
            <section>
              <h2 className="font-display text-2xl font-bold mb-3">{t('tags')}</h2>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <span key={tag} className="px-3 py-1.5 rounded-lg border border-line text-sm">{tag}</span>
                ))}
              </div>
            </section>
            <Simulator property={p} />
            {hood ? (
              <section>
                <h2 className="font-display text-2xl font-bold mb-3">{t('hood_title')}</h2>
                <div className="card p-5">
                  <p className="font-bold text-lg">{hoodName}</p>
                  <p className="mt-2 text-sm text-muted leading-relaxed">{hoodDesc}</p>
                  <Link href={`/marche/${hood.city}/${hood.slug}`} className="mt-4 inline-block text-sm font-semibold text-brand">
                    {t('hood_cta')}
                  </Link>
                </div>
              </section>
            ) : null}
          </div>
          <aside className="lg:sticky lg:top-24">
            <PropertyActions property={p} />
          </aside>
        </div>

        {similar.length > 0 ? (
          <div className="mt-16">
            <h2 className="font-display text-2xl font-bold mb-6">{t('similar')}</h2>
            <div className="grid gap-5 md:grid-cols-3">
              {similar.map((s) => (
                <PropertyCard key={s.id} property={s} />
              ))}
            </div>
          </div>
        ) : null}
      </div>
      <PropertyStickyBar property={p} />
    </>
  );
}
