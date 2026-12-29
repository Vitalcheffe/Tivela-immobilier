import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { PropertyGallery } from '@/components/property/PropertyGallery';
import { Simulator } from '@/components/property/Simulator';
import { PropertyActions } from '@/components/property/PropertyActions';
import { PropertyStickyBar } from '@/components/property/PropertyStickyBar';
import { PropertyCard } from '@/components/collection/PropertyCard';
import { Reveal } from '@/components/providers/Reveal';
import { getNeighborhoodBySlug, getProperties, getProperty } from '@/lib/data';
import { CATEGORY_LABELS, STATUS_LABELS, cityLabel } from '@/lib/constants';
import { buildMetadata, residenceJsonLd, breadcrumbJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import type { Locale } from '@/i18n/routing';

export function generateStaticParams() {
  return ['fr', 'en', 'ar'].flatMap((locale) =>
    [
      'anfa-celeste', 'les-cedres-bouskoura', 'ocean-terraces-dar-bouazza', 'amelkis-edge-palmeraie',
      'malabata-bay-penthouse', 'terrain-golf-bouskoura', 'palm-signature-frond', 'palm-gateway-sky',
      'burj-vista-sky', 'hills-golf-villas', 'marina-quays-west', 'creek-rise-peak', 'bay-canal-penthouse'
    ].map((slug) => ({ locale, slug }))
  );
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

  const images = p.gallery
    .filter((g) => g.src)
    .map((g) => ({ src: g.src as string, alt: loc === 'ar' ? g.alt_ar : loc === 'en' ? g.alt_en : g.alt_fr }));

  const hoodName = hood ? (loc === 'ar' ? hood.name_ar : loc === 'en' ? hood.name_en : hood.name_fr) : null;
  const hoodDesc = hood ? (loc === 'ar' ? hood.description_ar : loc === 'en' ? hood.description_en : hood.description_fr) : null;
  const hoodHighlights = hood ? (loc === 'ar' ? hood.highlights_ar : loc === 'en' ? hood.highlights_en : hood.highlights_fr) : [];

  return (
    <>
      <JsonLd
        data={[
          residenceJsonLd(p, hood),
          breadcrumbJsonLd([
            { name: 'Tivela', url: `/${locale}` },
            { name: t('description'), url: `/${locale}/collection` },
            { name: title, url: `/${locale}/collection/${slug}` }
          ])
        ]}
      />

      <div className="max-w-editorial mx-auto px-5 md:px-8 pt-8 md:pt-12 pb-20 md:pb-28">
        {/* Fil d'Ariane */}
        <nav className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-slate mb-6" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-brass transition-colors">Tivela</Link>
          <span className="text-limestone/25">/</span>
          <Link href="/collection" className="hover:text-brass transition-colors">{tCommon('discover')}</Link>
          <span className="text-limestone/25">/</span>
          <span className="text-alabaster/60 truncate">{title}</span>
        </nav>

        {/* En-tête */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 mb-8">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-brass mb-3">
              {cityLabel(p.city, loc)} {hoodName ? `· ${hoodName}` : ''} · {CATEGORY_LABELS[p.category][loc]}
            </p>
            <h1 className="font-display text-4xl md:text-6xl font-medium text-alabaster leading-[1.05]">{title}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-alabaster/70">
              {p.bedrooms_min ? (
                <span className="tabular-nums">
                  {p.bedrooms_min === p.bedrooms_max ? p.bedrooms_min : `${p.bedrooms_min}–${p.bedrooms_max}`} {tCommon('bedrooms')}
                </span>
              ) : null}
              <span className="tabular-nums">{p.surface_min === p.surface_max ? `${p.surface_min}` : `${p.surface_min}–${p.surface_max}`} {tCommon('sqm')}</span>
              <span>{tCommon('delivery')} · {p.delivery}</span>
              <span className="text-brass tabular-nums">{tCommon('yield')} {p.estimated_yield.toFixed(1)}%</span>
              <span className="px-2 py-0.5 rounded-[2px] border border-limestone/20 text-[11px]">{STATUS_LABELS[p.status][loc]}</span>
            </div>
          </div>
          {p.is_demo ? (
            <p className="text-[10.5px] uppercase tracking-[0.16em] text-slate border border-limestone/15 rounded-[2px] px-3 py-2">
              {tCommon('demoNotice')}
            </p>
          ) : null}
        </div>

        {/* Galerie */}
        <PropertyGallery images={images} />

        {/* Corps + aside */}
        <div className="mt-12 md:mt-16 grid gap-10 lg:grid-cols-[1.6fr_1fr] items-start">
          <div className="space-y-12">
            <Reveal>
              <h2 className="font-display text-2xl md:text-3xl font-medium text-alabaster mb-4">{t('description')}</h2>
              <p className="text-[15px] leading-[1.85] text-alabaster/75">{description}</p>
            </Reveal>

            <Reveal>
              <h2 className="font-display text-2xl md:text-3xl font-medium text-alabaster mb-5">{t('tags')}</h2>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <span key={tag} className="px-3 py-1.5 rounded-[2px] border border-limestone/15 text-[12.5px] text-alabaster/75">
                    {tag}
                  </span>
                ))}
              </div>
            </Reveal>

            <Reveal>
              <Simulator property={p} />
            </Reveal>

            {/* Quartier */}
            {hood ? (
              <Reveal>
                <h2 className="font-display text-2xl md:text-3xl font-medium text-alabaster mb-5">{t('hood_title')}</h2>
                <div className="rounded-[4px] border border-limestone/12 bg-charcoal overflow-hidden">
                  <div className="grid md:grid-cols-[1fr_1.2fr]">
                    <div className="relative aspect-[4/3]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.city === 'dubai' ? '/media/library/dubai-05.jpg' : p.city === 'marrakech' ? '/media/library/morocco-02.jpg' : p.city === 'tanger' ? '/media/library/pool-05.jpg' : '/media/library/morocco-06.jpg'}
                        alt={hoodName ?? ''}
                        className="absolute inset-0 h-full w-full object-cover"
                        loading="lazy"
                      />
                    </div>
                    <div className="p-6 md:p-8">
                      <p className="font-display text-xl text-alabaster">{hoodName}</p>
                      <div className="mt-4 grid grid-cols-2 gap-3">
                        <div className="rounded-[3px] bg-obsidian/60 border border-limestone/10 p-3">
                          <p className="text-[9.5px] uppercase tracking-[0.16em] text-slate mb-1">{t('hood_yield')}</p>
                          <p className="text-[15px] font-semibold text-brass tabular-nums">{hood.avg_yield.toFixed(1)}%</p>
                        </div>
                        <div className="rounded-[3px] bg-obsidian/60 border border-limestone/10 p-3">
                          <p className="text-[9.5px] uppercase tracking-[0.16em] text-slate mb-1">{t('hood_price')}</p>
                          <p className="text-[13px] font-semibold text-alabaster tabular-nums">
                            {new Intl.NumberFormat(loc === 'ar' ? 'ar-MA-u-nu-latn' : loc).format(hood.avg_price)} {hood.price_unit === 'mad_sqm' ? 'MAD/m²' : 'AED/sqft'}
                          </p>
                        </div>
                      </div>
                      <p className="mt-4 text-[13.5px] leading-relaxed text-alabaster/70">{hoodDesc}</p>
                      <ul className="mt-4 space-y-1.5">
                        {hoodHighlights.slice(0, 4).map((h) => (
                          <li key={h} className="flex items-center gap-2.5 text-[12.5px] text-alabaster/65">
                            <span className="w-1 h-1 rounded-full bg-brass shrink-0" />
                            {h}
                          </li>
                        ))}
                      </ul>
                      <Link
                        href={`/marche/${hood.city}/${hood.slug}`}
                        className="mt-5 inline-block text-[12px] uppercase tracking-[0.16em] text-brass link-quiet"
                      >
                        {loc === 'ar' ? 'اکتشف الحي' : loc === 'en' ? 'Explore the district' : 'Explorer le quartier'} →
                      </Link>
                    </div>
                  </div>
                </div>
              </Reveal>
            ) : null}
          </div>

          {/* Aside sticky */}
          <aside className="lg:sticky lg:top-28">
            <PropertyActions property={p} />
          </aside>
        </div>

        {/* Similaires */}
        {similar.length > 0 ? (
          <div className="mt-16 md:mt-24">
            <h2 className="font-display text-2xl md:text-3xl font-medium text-alabaster mb-8">{t('similar')}</h2>
            <div className="grid gap-6 md:gap-8 md:grid-cols-3">
              {similar.map((s, i) => (
                <Reveal key={s.id} delay={i * 0.07}>
                  <PropertyCard property={s} />
                </Reveal>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {/* Barre d'action mobile (prix + concierge) */}
      <PropertyStickyBar property={p} />
    </>
  );
}
