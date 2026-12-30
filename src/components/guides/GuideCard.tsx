import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { locGuide, type Guide, type GuideLocale } from '@/data/guides';
import { guidesHubCopy } from './copy';

export function GuideCard({
  guide,
  locale,
  featured = false
}: {
  guide: Guide;
  locale: GuideLocale;
  featured?: boolean;
}) {
  const copy = guidesHubCopy(locale);
  const title = locGuide(locale, guide.title);
  const dek = locGuide(locale, guide.dek);

  return (
    <Link
      href={`/guides/${guide.slug}`}
      className={`group flex h-full flex-col overflow-hidden border border-[#E7E3DC] bg-white transition-colors hover:border-[#111111] ${
        featured ? 'md:col-span-2 md:grid md:grid-cols-2' : ''
      }`}
    >
      <div className={`relative overflow-hidden bg-[#E7E3DC] ${featured ? 'min-h-[240px] md:min-h-full' : 'aspect-[16/10]'}`}>
        <Image
          src={guide.image}
          alt={locGuide(locale, guide.imageAlt)}
          fill
          sizes={featured ? '(max-width: 768px) 100vw, 50vw' : '(max-width: 768px) 100vw, 33vw'}
          className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-1 flex-col p-5 md:p-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] uppercase tracking-[0.16em] text-[#5C5852]">
          <span>
            {guide.readingMinutes} {copy.reading}
          </span>
          <span aria-hidden="true">·</span>
          <span>{copy.categories[guide.categories[0]]}</span>
        </div>
        <h2 className={`mt-3 font-display font-semibold tracking-tight text-[#111111] ${featured ? 'text-2xl md:text-3xl' : 'text-xl'}`}>
          {title}
        </h2>
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#5C5852]">{dek}</p>
        <span className="mt-5 text-sm font-semibold text-[#111111] underline-offset-4 group-hover:underline">{copy.open}</span>
      </div>
    </Link>
  );
}
