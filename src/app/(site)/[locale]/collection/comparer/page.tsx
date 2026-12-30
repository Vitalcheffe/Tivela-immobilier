import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { getProperties } from '@/lib/data';
import { COLLECTION_COPY, type CollectionLocale } from '@/components/collection/copy';
import { titleOf } from '@/components/collection/catalog';
import { coverOf } from '@/lib/property';
import { buildMetadata } from '@/lib/seo';
import type { Locale } from '@/i18n/routing';
import Image from 'next/image';
import { Price } from '@/components/ui/Price';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as CollectionLocale;
  return buildMetadata({
    title: `${COLLECTION_COPY[loc].compare} — Tivela`,
    description: COLLECTION_COPY[loc].metaDescription,
    path: '/collection/comparer',
    locale: loc as Locale
  });
}

export default async function CompareListingsPage({
  params,
  searchParams
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ ids?: string }>;
}) {
  const { locale } = await params;
  const { ids } = await searchParams;
  setRequestLocale(locale as Locale);
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as CollectionLocale;
  const copy = COLLECTION_COPY[loc];
  const slugs = (ids ?? '').split(',').map((item) => item.trim()).filter(Boolean).slice(0, 3);
  const properties = (await getProperties()).filter((item) => slugs.includes(item.slug));

  return (
    <div className="mx-auto max-w-[1180px] px-4 py-10 md:px-8">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">{copy.eyebrow}</p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight">{copy.compare}</h1>
      {properties.length < 2 ? (
        <div className="mt-8 rounded-[28px] border border-[#E7E3DC] bg-white p-8">
          <p className="text-sm text-[#5C5852]">{copy.compareEmpty}</p>
          <Link href="/collection" className="btn-primary mt-5">{copy.openListing}</Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {properties.map((property) => (
            <article key={property.slug} className="overflow-hidden rounded-[24px] border border-[#E7E3DC] bg-white">
              <div className="relative aspect-[4/3]">
                <Image src={coverOf(property)} alt={titleOf(property, loc)} fill sizes="33vw" className="object-cover" />
              </div>
              <div className="p-5">
                <h2 className="font-semibold">{titleOf(property, loc)}</h2>
                <Price amount={property.base_price} from={property.currency} className="mt-2 block text-lg font-semibold" />
                <p className="mt-2 text-sm text-[#5C5852]">{property.surface_min}–{property.surface_max} m² · {property.delivery}</p>
                <Link href={`/collection/${property.slug}`} className="mt-4 inline-flex text-sm font-semibold">{copy.openListing}</Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
