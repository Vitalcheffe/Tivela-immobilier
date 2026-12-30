import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { MixedHeading } from '@/components/ui/MixedHeading';
import { BuyerWorkspace } from './BuyerWorkspace';
import { buyerCopy } from './copy';
import { listingFromProperty, type BuyerListing } from './model';
import { getMarketZones, getProperties, toZoneMedian } from '@/lib/data';

export async function BuyerProspection({ locale }: { locale: string }) {
  const copy = buyerCopy(locale);
  const [properties, zones] = await Promise.all([getProperties(), getMarketZones()]);
  const listings: BuyerListing[] = properties
    .map((property) => listingFromProperty(property))
    .filter((listing): listing is BuyerListing => listing !== null);

  return (
    <div className="bg-[#FAF9F6] text-[#111111]">
      <section className="bg-[#FAF9F6]">
        <div className="mx-auto grid max-w-[1180px] gap-10 px-4 py-16 md:grid-cols-[1.1fr_0.9fr] md:px-8 md:py-24">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#736E66]">{copy.prospectEyebrow}</p>
            <MixedHeading
              as="h1"
              before={copy.prospectBefore}
              accent={copy.prospectAccent}
              after={copy.prospectAfter}
              className="mt-4 text-4xl leading-[1.05] md:text-6xl"
              accentClassName="text-[#111111]"
            />
            <p className="mt-5 max-w-xl text-base leading-8 text-[#736E66]">{copy.prospectLead}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/workspace/acheteur" className="rounded-full bg-[#111111] px-5 py-3 text-sm font-semibold text-white">
                {copy.prospectCta}
              </Link>
              <Link href="/signup?role=buyer" className="rounded-full border border-[#111111] bg-white px-5 py-3 text-sm font-semibold">
                {copy.prospectSecondary}
              </Link>
            </div>
          </div>
          <div className="relative min-h-[280px] overflow-hidden rounded-[32px] border border-[#E7E3DC] shadow-[0_30px_80px_-36px_rgba(17,17,17,0.28)]">
            <Image
              src="/media/editorial/villa-pool-white.jpg"
              alt={copy.prospectEyebrow}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 40vw"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1180px] px-4 py-16 md:px-8">
        <MixedHeading
          as="h2"
          before={copy.pathTitle}
          accent={copy.pathAccent}
          className="text-3xl md:text-5xl"
          accentClassName="text-[#111111]"
        />
        <p className="mt-4 max-w-2xl text-sm leading-7 text-[#736E66] md:text-base">{copy.pathLead}</p>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {copy.pathItems.map((item, index) => (
            <article key={item.title} className="rounded-[28px] border border-[#E7E3DC] bg-white p-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#736E66]">0{index + 1}</p>
              <h3 className="mt-2 text-xl font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm leading-7 text-[#736E66]">{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-[#E7E3DC] bg-white">
        <div className="mx-auto max-w-[1180px] px-4 py-16 md:px-8">
          <h2 className="font-display text-3xl md:text-4xl">{copy.proofTitle}</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-4">
            {copy.proofItems.map((item) => (
              <article key={item.title} className="rounded-[24px] border border-[#E7E3DC] bg-[#FAF9F6] p-5">
                <h3 className="text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-7 text-[#736E66]">{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-4 py-16 md:px-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#736E66]">{copy.preview}</p>
        <h2 className="mt-3 font-display text-3xl md:text-4xl">{copy.previewTitle}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-[#736E66]">{copy.previewLead}</p>
        <div className="mt-8 overflow-hidden rounded-[32px] border border-[#E7E3DC] bg-white">
          <BuyerWorkspace locale={locale} listings={listings} zones={zones.map(toZoneMedian)} variant="preview" />
        </div>
      </section>
    </div>
  );
}
